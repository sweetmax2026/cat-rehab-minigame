import './style.css';
import './clinic/clinic.css';

const root = document.getElementById('app');
if (!root) throw new Error('#app not found');

// 默认启动 V2《1 号体检诊室》；?mode=v1 回到旧版 5 关微游戏。
const mode = new URLSearchParams(location.search).get('mode');
if (mode === 'v1') {
  void Promise.all([import('./engine/runner'), import('./games/registry')]).then(([{ GameRunner }, { GAMES }]) => {
    new GameRunner(root, GAMES);
  });
} else {
  void import('./clinic/clinicApp').then(({ ClinicApp }) => {
    new ClinicApp(root);
  });
}
