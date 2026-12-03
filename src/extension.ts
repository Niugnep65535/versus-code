import * as vscode from 'vscode';
import * as path from 'path';
import * as RPC from 'discord-rpc';

const clientId = '1578056373566971964'; // 填入你的 Application ID
let rpc: RPC.Client | undefined;
let startTimestamp: Date;

export function activate(context: vscode.ExtensionContext) {
    startTimestamp = new Date();
    rpc = new RPC.Client({ transport: 'ipc' });

    // 連線成功後開始更新狀態
    rpc.on('ready', () => {
        updateActivity();

        // 當你切換分頁或修改檔案時，即時更新 Discord 狀態
        context.subscriptions.push(
            vscode.window.onDidChangeActiveTextEditor(() => updateActivity()),
            vscode.workspace.onDidChangeTextDocument(() => updateActivity())
        );
    });

    // 連線到本地端正在執行的 Discord 桌面版（若沒開 Discord 則忽略錯誤）
    rpc.login({ clientId }).catch((err) => {
        console.error('無法連線到 Discord:', err);
    });
}

function updateActivity() {
    if (!rpc) {
        return;
    }

    const editor = vscode.window.activeTextEditor;
    const workspaceName = vscode.workspace.name || '無工作區';

    if (editor) {
        const fileName = path.basename(editor.document.fileName);
        const lineCount = editor.document.lineCount;
        const currentLine = editor.selection.active.line + 1;

        rpc.setActivity({
            details: `正在編輯：${fileName} (${currentLine}/${lineCount} 行)`,
            state: `專案：${workspaceName}`,
            startTimestamp,
            largeImageKey: 'vscode', // 對應後台 Art Assets 上傳的圖片名稱
            largeImageText: '微軟大戰代碼',
            instance: false,
        });
    } else {
        rpc.setActivity({
            details: '發呆中（未開啟檔案）',
            state: `專案：${workspaceName}`,
            startTimestamp,
            largeImageKey: 'vscode',
            largeImageText: '微軟大戰代碼',
            instance: false,
        });
    }
}

export function deactivate() {
    if (rpc) {
        rpc.destroy();
    }
}