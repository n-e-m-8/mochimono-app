// 保存時のキー名（ブラウザ内の目印）
const STORAGE_KEY = "mochimono_app_data_v1";

// 初回起動時の初期データ（シーンごとに持ち物リストを持つ）
const defaultData = {
  currentScene: "温泉",
  scenes: {
    "温泉": [
      { id: 1, name: "お金", checked: false },
      { id: 2, name: "着替え（下着）", checked: false },
      { id: 3, name: "タオル2枚", checked: false },
      { id: 4, name: "シャンプー、コンディショナー、クレンジング、洗顔", checked: false },
      { id: 5, name: "ボディタオル", checked: false },
      { id: 6, name: "化粧水・乳液", checked: false },
      { id: 7, name: "ブラシ", checked: false },
      { id: 8, name: "飲みもの", checked: false }
    ],
    "出張": [
      { id: 9, name: "着替え（服、下着、靴下）", checked: false },
      { id: 10, name: "お風呂用品", checked: false },
      { id: 11, name: "化粧水、乳液", checked: false },
      { id: 12, name: "メイク道具", checked: false },
      { id: 13, name: "日焼け止め", checked: false },
      { id: 14, name: "充電器", checked: false },
      { id: 15, name: "iPad", checked: false },
      { id: 16, name: "折り畳み傘", checked: false },
      { id: 17, name: "ティッシュ、ハンカチ", checked: false },
      { id: 18, name: "水筒", checked: false },
      { id: 19, name: "筆記用具", checked: false }
    ]
  }
};

// 現在のアプリの状態（データ）を読み込む関数
function loadData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    return JSON.parse(saved);
  }
  return structuredClone(defaultData);
}

// 現在のデータをlocalStorageに保存する関数
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
}

// アプリ全体の状態を変数に保持
let appData = loadData();

// 画面上の要素（DOM）を取得しておく
const sceneTabsEl = document.getElementById("scene-tabs");
const checklistEl = document.getElementById("checklist");
const itemInputEl = document.getElementById("item-input");
const addBtnEl = document.getElementById("add-btn");
const resetBtnEl = document.getElementById("reset-btn");
const addSceneBtnEl = document.getElementById("add-scene-btn");

// シーン切り替えタブを描画する関数
function renderTabs() {
  sceneTabsEl.innerHTML = "";

  const sceneNames = Object.keys(appData.scenes);

  sceneNames.forEach((sceneName) => {
    const btn = document.createElement("button");
    btn.textContent = sceneName;
    btn.className = "tab" + (sceneName === appData.currentScene ? " active" : "");

    btn.addEventListener("click", () => {
      appData.currentScene = sceneName;
      saveData();
      render();
    });

    sceneTabsEl.appendChild(btn);
  });
}

// 現在のシーンの持ち物リストを描画する関数
function renderChecklist() {
  checklistEl.innerHTML = "";

  const items = appData.scenes[appData.currentScene];

  // 元の配列順を壊さずコピーを作り、未チェック（false）を先、チェック済み（true）を後に並べる
  const sortedItems = items.slice().sort((a, b) => Number(a.checked) - Number(b.checked));

  sortedItems.forEach((item) => {
    const li = document.createElement("li");
    li.className = item.checked ? "checked" : "";

    const label = document.createElement("label");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = item.checked;

    checkbox.addEventListener("change", () => {
      item.checked = checkbox.checked;
      saveData();
      renderChecklist();
    });

    const span = document.createElement("span");
    span.textContent = item.name;

    label.appendChild(checkbox);
    label.appendChild(span);

    // 削除ボタンを作る
    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "×";
    deleteBtn.setAttribute("aria-label", `${item.name}を削除`);

    // 削除ボタンをクリックしたときの処理
    deleteBtn.addEventListener("click", () => {
      appData.scenes[appData.currentScene] = items.filter(
        (target) => target.id !== item.id
      );
      saveData();
      renderChecklist();
    });

    li.appendChild(label);
    li.appendChild(deleteBtn);
    checklistEl.appendChild(li);
  });
}

// タブとリストをまとめて描画する関数
function render() {
  renderTabs();
  renderChecklist();
}

// 持ち物を追加する処理
function addItem() {
  const text = itemInputEl.value.trim();
  if (text === "") {
    return;
  }

  const items = appData.scenes[appData.currentScene];
  items.push({
    id: Date.now(),
    name: text,
    checked: false
  });

  saveData();
  renderChecklist();

  itemInputEl.value = "";
  itemInputEl.focus();
}

// イベント（操作）を登録する
addBtnEl.addEventListener("click", addItem);

itemInputEl.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    addItem();
  }
});

resetBtnEl.addEventListener("click", () => {
  const items = appData.scenes[appData.currentScene];
  items.forEach((item) => {
    item.checked = false;
  });

  saveData();
  renderChecklist();
});

// 新しいシーンを追加する処理
addSceneBtnEl.addEventListener("click", () => {
  const inputName = window.prompt("新しいシーン名を入力してください（例：ジム、旅行）");

  // キャンセルされた場合や、空文字・空白のみの場合は何もしない
  if (!inputName) {
    return;
  }

  const sceneName = inputName.trim();
  if (sceneName === "") {
    return;
  }

  // すでに同じ名前のシーンがある場合は、そのシーンに切り替えるだけにする
  if (appData.scenes[sceneName]) {
    appData.currentScene = sceneName;
    saveData();
    render();
    return;
  }

  // 新しいシーンの空リストを作成し、そのシーンを現在選択中にする
  appData.scenes[sceneName] = [];
  appData.currentScene = sceneName;

  saveData();
  render();
});

// 最後に初回描画を実行
render();