/**
 * 占位关工厂：展示清晰占位提示 + 「快速通过」/「模拟破功」按钮，保证 5 关闭环可完整跑通。
 * 真正的关卡实现不要依赖本文件（替换 gNN-slot.ts 时可整体删除对它的 import）。
 */
import { createCat } from '../engine/catArt';
import type { MicrogameDefinition, MicrogameContext } from '../engine/types';

export interface PlaceholderSpec {
  id: string;
  order: number;
  title: string;
  commandVerb: string;
  subtitle: string;
  durationSec: number;
}

export function createPlaceholder(spec: PlaceholderSpec): MicrogameDefinition {
  return {
    ...spec,
    mount(ctx: MicrogameContext): () => void {
      const root = document.createElement('div');
      root.className = 'mg-placeholder';
      root.dataset.testid = `placeholder-${spec.id}`;
      root.innerHTML = `
        <div class="ph-card">
          <div class="ph-tag">占位关 · 待替换</div>
          <div class="ph-title">第 ${spec.order} 关《${spec.title}》</div>
          <div class="ph-cat"></div>
          <p class="ph-text">这里将由后续并行开发的真正玩法替换。<br/>替换文件：<code>src/games/g0${spec.order}-slot.ts</code></p>
          <div class="ph-actions">
            <button type="button" class="btn-seal ph-pass" data-testid="quick-pass">快速通过</button>
            <button type="button" class="btn-paper ph-break" data-testid="fake-break">模拟破功 +1</button>
          </div>
        </div>`;
      const cat = createCat({ variant: spec.order % 2 ? 'calico' : 'orange', expression: 'sleepy', body: true, width: 120 });
      (root.querySelector('.ph-cat') as HTMLElement).append(cat.el);
      ctx.container.append(root);
      ctx.setHint('占位关：点「快速通过」继续');

      const pass = root.querySelector('.ph-pass') as HTMLButtonElement;
      const brk = root.querySelector('.ph-break') as HTMLButtonElement;
      const onPass = () => {
        ctx.audio.click();
        ctx.finish({
          resisted: true,
          touches: 0,
          punchline: `第 ${spec.order} 关还是占位，医生批准你「免试通过」。`,
          stampText: '勉强过关',
          detailTag: '占位关·快速通过',
        });
      };
      const onBreak = () => {
        ctx.addBreakCount(1);
        ctx.audio.failSlide();
        ctx.juice.addTrauma(0.4);
        ctx.finish({
          resisted: false,
          touches: 1,
          punchline: `第 ${spec.order} 关是占位，你居然也能破功？医生服了。`,
          stampText: '当场破功',
          detailTag: '占位关·模拟破功',
        });
      };
      pass.addEventListener('click', onPass);
      brk.addEventListener('click', onBreak);
      return () => {
        pass.removeEventListener('click', onPass);
        brk.removeEventListener('click', onBreak);
      };
    },
  };
}
