import test from "node:test";
import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "../server.mjs";

const chromePath =
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

test(
  "teacher can finish and recover a reviewed record, then work offline",
  { timeout: 45000 },
  async () => {
    const server = createServer(async () => ({
      suggestions: [
        { kind: "question", text: "¿Cuándo ocurre la dificultad?" },
        { kind: "possibility", text: "Usar tarjetas de colores." },
      ],
    }));
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const profile = mkdtempSync(join(tmpdir(), "eduplanes-chrome-"));
    const chrome = spawn(
      chromePath,
      [
        "--headless=new",
        "--no-first-run",
        "--no-default-browser-check",
        "--disable-gpu",
        "--remote-debugging-port=0",
        `--user-data-dir=${profile}`,
        "about:blank",
      ],
      { stdio: "ignore" },
    );
    let socket;
    try {
      let debuggerUrl;
      for (let i = 0; i < 100; i++) {
        try {
          const port = readFileSync(
            join(profile, "DevToolsActivePort"),
            "utf8",
          ).split("\n")[0];
          const targets = await (
            await fetch(`http://127.0.0.1:${port}/json`)
          ).json();
          debuggerUrl = targets.find(
            (target) => target.type === "page",
          ).webSocketDebuggerUrl;
          if (debuggerUrl) break;
        } catch {
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
      }
      assert.ok(debuggerUrl, "Chrome debugging endpoint starts");
      socket = new WebSocket(debuggerUrl);
      await new Promise((resolve, reject) => {
        socket.onopen = resolve;
        socket.onerror = reject;
      });
      let nextId = 0;
      const pending = new Map();
      socket.onmessage = (event) => {
        const message = JSON.parse(event.data);
        if (!message.id) return;
        const item = pending.get(message.id);
        pending.delete(message.id);
        message.error
          ? item.reject(new Error(message.error.message))
          : item.resolve(message.result);
      };
      const command = (method, params = {}) =>
        new Promise((resolve, reject) => {
          const id = ++nextId;
          pending.set(id, { resolve, reject });
          socket.send(JSON.stringify({ id, method, params }));
        });
      const evaluate = async (expression) => {
        const result = await command("Runtime.evaluate", {
          expression,
          awaitPromise: true,
          returnByValue: true,
        });
        if (result.exceptionDetails)
          throw new Error(result.exceptionDetails.text);
        return result.result.value;
      };
      const eventually = async (expression) => {
        for (let i = 0; i < 100; i++) {
          const value = await evaluate(expression);
          if (value) return value;
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
        throw new Error(`Timed out: ${expression}`);
      };
      await command("Page.enable");
      await command("Runtime.enable");
      await command("Page.navigate", {
        url: `http://127.0.0.1:${server.address().port}/`,
      });
      await eventually(
        "document.querySelector('#approval')?.textContent.includes('pendiente')",
      );
      await evaluate(`(() => {
      for (const [id, text] of Object.entries({ learning: 'Reconocen letras.', difficulties: 'Escuché confusión de sonidos.', resources: 'Tenemos libros.' })) {
        const field = document.getElementById(id); field.value = text; field.dispatchEvent(new Event('input', { bubbles: true }));
      }
      document.getElementById('samples').click();
    })()`);
      assert.match(await eventually("document.querySelector('dialog.send')?.open && document.querySelector('dialog.send dl').textContent"), /Reconocen letras/);
      await eventually("document.querySelector('dialog.send')?.open && document.getElementById('send').disabled");
      await evaluate("document.getElementById('send-confirm').click()");
      await eventually("!document.getElementById('send').disabled");
      await evaluate("document.getElementById('send').click()");
      await eventually("document.querySelectorAll('.suggestion').length === 2");
      assert.match(
        await evaluate("document.querySelector('.suggestion').textContent"),
        /Sugerencia de IA.*Por revisar/,
      );
      await evaluate("[...document.querySelector('.suggestion').querySelectorAll('button')].find(button => button.textContent === 'Editar').click()");
      await eventually("!!document.querySelector('.suggestion textarea')");
      await evaluate(`(() => {
      const cards = document.querySelectorAll('.suggestion');
      cards[0].querySelector('textarea').value = '¿En qué juegos ocurre?';
      [...cards[0].querySelectorAll('button')].find(button => button.textContent === 'Guardar').click();
      [...cards[1].querySelectorAll('button')].find(button => button.textContent === 'Descartar').click();
      document.getElementById('approve').click();
    })()`);
      assert.match(
        await evaluate("document.querySelector('#approval').textContent"),
        /aprobado/,
      );
      const backup = await evaluate(`(async () => {
      const original = URL.createObjectURL;
      URL.createObjectURL = blob => { window.__download = blob; return original.call(URL, blob); };
      document.getElementById('backup').click();
      return await window.__download.text();
    })()`);
      const parsed = JSON.parse(backup);
      assert.equal(
        parsed.suggestions[0].originalText,
        "¿Cuándo ocurre la dificultad?",
      );
      assert.equal(parsed.suggestions[1].review, "rejected");
      await evaluate(`(() => { window.__cancelConfirmation = false; window.confirm = () => { window.__cancelConfirmation = true; return false; }; document.getElementById('interests').value = 'Edición sin guardar'; const transfer = new DataTransfer(); transfer.items.add(new File([${JSON.stringify(backup)}], 'backup.json')); const input = document.getElementById('restore'); input.files = transfer.files; input.dispatchEvent(new Event('change', { bubbles: true })); })()`);
      await eventually("window.__cancelConfirmation && document.querySelector('#restore').value === ''");
      assert.equal(await evaluate("document.getElementById('interests').value"), 'Edición sin guardar');
      await evaluate(`(() => { window.confirm = () => true; const transfer = new DataTransfer(); transfer.items.add(new File([${JSON.stringify(backup)}], 'backup.json')); const input = document.getElementById('restore'); input.files = transfer.files; input.dispatchEvent(new Event('change', { bubbles: true })); })()`);
      await eventually("document.querySelector('.suggestion-text').textContent === '¿En qué juegos ocurre?'");
      await evaluate(`(() => { window.__confirmCalls = 0; window.confirm = () => { window.__confirmCalls++; return true; }; const transfer = new DataTransfer(); transfer.items.add(new File(['invalid'], 'bad.json')); const input = document.getElementById('restore'); input.files = transfer.files; input.dispatchEvent(new Event('change', { bubbles: true })); })()`);
      await eventually("document.querySelector('#status').textContent.includes('No se abrió la copia')");
      assert.equal(await evaluate('window.__confirmCalls'), 0);
      assert.equal(await evaluate("document.querySelector('.suggestion-text').textContent"), '¿En qué juegos ocurre?');
      await evaluate(`(() => { window.__originalSetItem = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new Error('storage unavailable'); }; const transfer = new DataTransfer(); transfer.items.add(new File([${JSON.stringify(backup)}], 'backup.json')); const input = document.getElementById('restore'); input.files = transfer.files; input.dispatchEvent(new Event('change', { bubbles: true })); })()`);
      await eventually("document.querySelector('#status').textContent.includes('storage unavailable')");
      assert.equal(await evaluate('window.__confirmCalls'), 1);
      assert.equal(await evaluate("document.querySelector('.suggestion-text').textContent"), '¿En qué juegos ocurre?');
      assert.equal(await evaluate("document.querySelector('#restore').value"), '');
      await evaluate('Storage.prototype.setItem = window.__originalSetItem');
      const updatedBackup = JSON.parse(backup);
      updatedBackup.suggestions[0].text = 'Texto restaurado';
      await evaluate(`(async () => {
        const transfer = new DataTransfer();
        transfer.items.add(new File([${JSON.stringify(JSON.stringify(updatedBackup))}], 'backup.json', { type: 'application/json' }));
        const input = document.getElementById('restore'); input.files = transfer.files;
        input.dispatchEvent(new Event('change', { bubbles: true }));
      })()`);
      await eventually("document.querySelector('.suggestion-text').textContent === 'Texto restaurado'");
      await evaluate("[...document.querySelector('.suggestion').querySelectorAll('button')].find(b => b.textContent === 'Cambiar decisión').click()");
      await eventually("[...document.querySelector('.suggestion').querySelectorAll('button')].some(b => b.textContent === 'Editar')");
      await evaluate("[...document.querySelector('.suggestion').querySelectorAll('button')].find(b => b.textContent === 'Editar').click()");
      assert.equal(await eventually("document.querySelector('.suggestion textarea')?.value"), 'Texto restaurado');
      await evaluate("[...document.querySelector('.suggestion').querySelectorAll('button')].find(b => b.textContent === 'Guardar').click()");
      await eventually("!document.querySelector('.suggestion textarea')");
      await evaluate(
        `(() => { const field = document.getElementById('learning'); field.value = 'Cambio temporal.'; field.dispatchEvent(new Event('input', { bubbles: true })); })()`,
      );
      await evaluate(`(async () => {
      const transfer = new DataTransfer();
      transfer.items.add(new File([${JSON.stringify(backup)}], 'backup.json', { type: 'application/json' }));
      const input = document.getElementById('restore'); input.files = transfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
      await eventually(
        "document.querySelector('#status').textContent === 'Copia de seguridad abierta.'",
      );
      assert.equal(
        await evaluate("document.getElementById('learning').value"),
        "Reconocen letras.",
      );
      await evaluate(`(async () => {
        const transfer = new DataTransfer();
        transfer.items.add(new File(['not JSON'], 'bad.json', { type: 'application/json' }));
        const input = document.getElementById('restore'); input.files = transfer.files;
        input.dispatchEvent(new Event('change', { bubbles: true }));
      })()`);
      await eventually("document.querySelector('#status').textContent.includes('No se abrió la copia de seguridad')");
      assert.equal(await evaluate("document.getElementById('learning').value"), 'Reconocen letras.');
      await evaluate(`(() => {
        window.__savedCreateObjectURL = URL.createObjectURL;
        URL.createObjectURL = () => { throw new Error('download unavailable'); };
        document.getElementById('backup').click();
      })()`);
      await eventually("document.querySelector('#status').textContent === 'No se pudo descargar la copia de seguridad.'");
      await evaluate("URL.createObjectURL = window.__savedCreateObjectURL");
      assert.equal(await evaluate("!document.querySelector('script[src*=docx]') && typeof window.docx?.Packer"), "undefined", "Word library is not loaded until export");
      await evaluate("document.getElementById('docx').click()");
      await eventually(
        "window.__download?.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'",
      );
      await evaluate(`(() => {
        window.__savedDocx = window.docx;
        window.docx = Object.create(window.docx, { Packer: { value: { toBlob: () => Promise.reject(new Error('broken')) } } });
        document.getElementById('docx').click();
      })()`);
      await eventually("document.querySelector('#status').textContent === 'No se pudo crear el documento.'");
      await evaluate("window.docx = window.__savedDocx");
      const docxBase64 = await evaluate(`(async () => {
      const bytes = new Uint8Array(await window.__download.arrayBuffer());
      let binary = ''; for (const byte of bytes) binary += String.fromCharCode(byte);
      return btoa(binary);
    })()`);
      const docxPath = join(profile, "registro.docx");
      writeFileSync(docxPath, Buffer.from(docxBase64, "base64"));
      const documentXml = execFileSync(
        "unzip",
        ["-p", docxPath, "word/document.xml"],
        { encoding: "utf8" },
      );
      assert.match(documentXml, /¿En qué juegos ocurre/);
      assert.doesNotMatch(documentXml, /Usar tarjetas de colores/);
      await evaluate(`(() => {
        window.__originalSetItem = Storage.prototype.setItem;
        Storage.prototype.setItem = () => { throw new Error('storage unavailable'); };
        const field = document.getElementById('learning');
        field.value = 'Texto todavía visible';
        field.dispatchEvent(new Event('input', { bubbles: true }));
      })()`);
      await eventually("document.querySelector('#status').textContent.includes('No se pudo guardar')");
      assert.equal(await evaluate("document.getElementById('learning').value"), 'Texto todavía visible');
      await evaluate(`(() => {
        Storage.prototype.setItem = window.__originalSetItem;
        const field = document.getElementById('learning');
        field.value = 'Reconocen letras.';
        field.dispatchEvent(new Event('input', { bubbles: true }));
        document.getElementById('approve').click();
      })()`);
      await eventually("document.querySelector('#approval').textContent.includes('aprobado')");
      await eventually("navigator.serviceWorker.controller !== null");
      await command("Network.enable");
      await command("Network.emulateNetworkConditions", {
        offline: true,
        latency: 0,
        downloadThroughput: 0,
        uploadThroughput: 0,
      });
      await command("Page.reload", { ignoreCache: true });
      await eventually(
        "document.querySelector('#approval')?.textContent.includes('aprobado')",
      );
      assert.equal(
        await evaluate("document.getElementById('learning').value"),
        "Reconocen letras.",
      );
      assert.equal(
        await evaluate("document.querySelectorAll('.suggestion').length"),
        2,
      );
      await evaluate(`(() => {
      URL.createObjectURL = blob => { window.__offlineDownload = blob; return 'blob:offline-test'; };
      document.getElementById('docx').click();
    })()`);
      await eventually(
        "window.__offlineDownload?.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'",
      );
      assert.ok(await evaluate("window.__offlineDownload.size > 1000"));
      await evaluate(`(() => {
        window.confirm = () => true; const field = document.getElementById('learning'); field.value = 'Edición sin conexión.';
        field.dispatchEvent(new Event('input', { bubbles: true }));
      })()`);
      await evaluate(`(async () => {
        const transfer = new DataTransfer();
        transfer.items.add(new File([${JSON.stringify(backup)}], 'backup.json', { type: 'application/json' }));
        const input = document.getElementById('restore'); input.files = transfer.files;
        input.dispatchEvent(new Event('change', { bubbles: true }));
      })()`);
      await eventually("document.querySelector('#status').textContent === 'Copia de seguridad abierta.'");
      assert.equal(await evaluate("document.getElementById('learning').value"), 'Reconocen letras.');
      await evaluate("document.getElementById('samples').click()");
      await eventually("document.querySelector('dialog.send')?.open && document.getElementById('send').disabled");
      await evaluate("document.getElementById('send-confirm').click()");
      await eventually("!document.getElementById('send').disabled");
      await evaluate("document.getElementById('send').click()");
      await eventually(
        "document.querySelector('#status').textContent === 'No se pudieron generar sugerencias. Inténtalo de nuevo.'",
      );
      assert.equal(
        await evaluate("document.querySelectorAll('.suggestion').length"),
        2,
      );
      assert.match(
        await evaluate("document.querySelector('#approval').textContent"),
        /aprobado/,
      );
    } finally {
      socket?.close();
      chrome.kill();
      if (chrome.exitCode === null)
        await new Promise((resolve) => chrome.once("exit", resolve));
      await new Promise((resolve) => server.close(resolve));
      rmSync(profile, {
        recursive: true,
        force: true,
        maxRetries: 5,
        retryDelay: 100,
      });
    }
  },
);
