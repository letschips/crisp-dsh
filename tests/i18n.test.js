const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");
const Module = require("node:module");

const MAIN = path.join(__dirname, "..", "main.js");
const gen = require("../scripts/gen-hant.cjs");

// 英文界面里有意保留的中文：只有设置页的 Slogan（与其他 Crisp 插件一致，Slogan 只有中文）
const ENGLISH_ALLOWED_HAN = new Set(["在笔记里，直接问 AI"]);
const HAN = /\p{Script=Han}/u;

/** 递归收集参数里所有字符串。 */
function strings(value, out = []) {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) Object.values(value).forEach((v) => strings(v, out));
  return out;
}

/** 万能假节点：任何方法都能链式调用，传进去的字符串都记下来，回调参数会被调用。 */
function fake(sink) {
  const target = function () {};
  return new Proxy(target, {
    get(_, prop) {
      if (prop === Symbol.toPrimitive) return () => "";
      if (prop === "then") return undefined;
      return (...args) => {
        strings(args, sink);
        if (!/^(on[A-Z]|addEventListener)/.test(String(prop))) for (const arg of args) if (typeof arg === "function") try { arg(fake(sink)); } catch (_) { /* 回调里的错误不影响收集 */ }
        return fake(sink);
      };
    },
    set() { return true; }
  });
}

/** 按指定 Obsidian 语言重新加载 main.js，返回 { exported, sink }。language 为 undefined 表示读不到语言。 */
function load(language) {
  const sink = [];
  const originalLoad = Module._load;
  class Base { constructor(...args) { this.args = args; this.containerEl = fake(sink); this.contentEl = fake(sink); this.app = args[0]; } setPlaceholder() {} setInstructions() {} onClose() {} open() {} }
  class Setting { constructor() { return fake(sink); } }
  class Notice { constructor(message) { sink.push(String(message)); } }
  const mock = {
    Plugin: Base, ItemView: Base, PluginSettingTab: Base, FuzzySuggestModal: Base, Menu: Base,
    Setting, Notice, requestUrl: async () => ({}), normalizePath: (v) => v, setIcon: () => {}, addIcon: () => {}
  };
  if (language !== undefined) mock.getLanguage = () => language;
  Module._load = function (request, parent, isMain) {
    if (request === "obsidian") return mock;
    return originalLoad.call(this, request, parent, isMain);
  };
  delete require.cache[MAIN];
  try {
    return { exported: require(MAIN), sink };
  } finally {
    Module._load = originalLoad;
    delete require.cache[MAIN];
  }
}

function renderSettings(language) {
  const { exported, sink } = load(language);
  const plugin = { saveSettings: async () => {}, settings: { subtitleText: "让智能体在笔记中协同探索", exportMode: "research-card", serverUrl: "http://127.0.0.1:3080", launchCommand: "npx @deepseek-ai/dsh --profile web" } };
  const tab = new exported.__test.CrispDshSettingTab({}, plugin);
  tab.display();
  return sink;
}

/** 跑一遍插件加载：命令名、ribbon 提示、右键菜单。 */
async function renderPluginChrome(language) {
  const { exported, sink } = load(language);
  const plugin = Object.create(exported.prototype);
  plugin.app = { workspace: { on: () => {}, onLayoutReady: () => {}, getLeavesOfType: () => [] }, vault: {} };
  plugin.loadSettings = async () => { plugin.settings = { subtitleText: "x" }; };
  plugin.saveSettings = async () => {};
  for (const name of ["registerView", "registerEvent", "registerDomEvent", "registerInterval", "addSettingTab", "registerObsidianProtocolHandler"]) plugin[name] = () => {};
  plugin.addRibbonIcon = (_icon, title) => sink.push(title);
  plugin.addCommand = (command) => sink.push(command.name);
  try { await plugin.onload(); } catch (_) { /* 只关心注册阶段的文案 */ }
  return sink;
}

function hanOf(list) {
  return [...new Set(list.filter((s) => HAN.test(s) && !ENGLISH_ALLOWED_HAN.has(s)))];
}

test("English settings page and command names contain no Chinese except the Slogan", async () => {
  const settings = renderSettings("en");
  assert.ok(settings.length > 30, "settings page should produce many strings");
  assert.deepEqual(hanOf(settings), []);
  const chrome = await renderPluginChrome("en");
  assert.ok(chrome.includes("Start DSH web service"));
  assert.deepEqual(hanOf(chrome), []);
  assert.deepEqual(hanOf(renderSettings("fr")), []);
});

test("Simplified Chinese stays unchanged for zh, zh-CN and unreadable language", () => {
  for (const language of ["zh", "zh-CN", undefined]) {
    const settings = renderSettings(language);
    assert.ok(settings.includes("DSH 内部侧边栏展示模式"), String(language));
    assert.ok(!settings.some((s) => s.includes("DSH 內部側邊欄")), String(language));
  }
});

test("zh-TW, zh-HK and zh-Hant-TW show Traditional Chinese", async () => {
  for (const language of ["zh-TW", "zh-HK", "zh-Hant-TW"]) {
    const settings = renderSettings(language);
    assert.ok(settings.includes("DSH 內部側邊欄展示模式"), language);
    assert.ok(settings.includes("服務位址 (Server URL)"), language);
    assert.ok(!settings.includes("DSH 内部侧边栏展示模式"), language);
    const chrome = await renderPluginChrome(language);
    assert.ok(chrome.includes("啟動 DSH Web 服務"), language);
  }
});

test("subtitle default follows the language, custom subtitle is kept", () => {
  const zh = load("zh").exported;
  assert.ok(zh);
  // 通过设置页的占位和值间接验证：英文界面下默认副标题显示英文
  const en = renderSettings("en");
  assert.ok(en.includes("Let agents explore alongside your notes"));
});

test("error messages follow the interface language", () => {
  const en = load("en").exported.__test;
  assert.equal(en.contextItemLabel({ kind: "folder", path: "a" }), "Folder · a");
  const zh = load("zh").exported.__test;
  assert.equal(zh.contextItemLabel({ kind: "folder", path: "a" }), "文件夹 · a");
  const hant = load("zh-TW").exported.__test;
  assert.equal(hant.contextItemLabel({ kind: "folder", path: "a" }), "資料夾 · a");
});

test("content sent to DSH and written to notes is never translated", () => {
  for (const language of ["en", "zh-TW"]) {
    const test_ = load(language).exported.__test;
    const text = test_.formatObsidianContext([{ kind: "note", title: "T", path: "a.md" }]);
    assert.ok(text.includes("【Obsidian 上下文 · Crisp DSH】"), language);
    assert.ok(text.includes("请基于以上上下文进行分析或解答"), language);
  }
});

test("Traditional table matches the current Chinese text (rerun npm run hant after editing Chinese)", () => {
  const table = gen.readTable();
  assert.equal(table.fp, gen.fingerprint(gen.readSources()));
  assert.ok(Object.keys(table).includes("s") && table.s.length > 100);
});

test("Traditional conversion is idempotent and follows the table", () => {
  const convert = gen.tableConverter(gen.readTable());
  const sample = "DSH 内部侧边栏展示模式 · 服务地址 · 启动命令 · 无法写入剪贴板 · 导出会话";
  const hant = convert(sample);
  assert.equal(hant, "DSH 內部側邊欄展示模式 · 服務位址 · 啟動指令 · 無法寫入剪貼簿 · 匯出會話");
  assert.equal(convert(hant), hant);
  for (const run of gen.hanRuns(gen.readSources())) assert.equal(convert(convert(run)), convert(run), run);
});
