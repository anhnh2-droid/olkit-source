import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlCard } from '@edmicro/olkit/card';
import type { AiTool, AiToolGroup } from '../../../../../shared/models/home-teacher.types';

/** Nhóm công cụ AI kèm đích điều hướng do trang gắn vào nhóm. */
export type AiToolGroupView = AiToolGroup & { route: string };

/** Công cụ AI kèm đích của nhóm chứa nó — trang điều hướng theo đích này. */
export type AiToolView = AiTool & { route: string };

@Component({
  selector: 'app-ai-tool-groups',
  standalone: true,
  imports: [OlCard, OlButton],
  templateUrl: './ai-tool-groups.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiToolGroups {
  /** Các nhóm — nhóm không có công cụ thì ẩn (theo spec §4c). */
  readonly groups = input.required<AiToolGroupView[]>();

  /** Bấm công cụ — trang điều hướng theo đích của nhóm chứa công cụ. */
  readonly selectTool = output<AiToolView>();

  protected toolView(group: AiToolGroupView, tool: AiTool): AiToolView {
    return { ...tool, route: group.route };
  }
}
