import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlCard } from '@edmicro/olkit/card';
import { OlItem } from '@edmicro/olkit/item';
import { OlIconShape, provideOlIcons } from '@edmicro/olkit-icons';
import {
  solar_book_2_bold_duotone,
  solar_calendar_mark_bold_duotone,
  solar_chart_2_bold_duotone,
  solar_chat_round_bold_duotone,
  solar_chat_round_dots_linear,
  solar_clipboard_check_bold_duotone,
  solar_clipboard_list_bold_duotone,
  solar_clipboard_text_bold_duotone,
  solar_eye_bold,
  solar_graph_new_bold_duotone,
  solar_lightbulb_bold_duotone,
  solar_magic_stick_3_bold_duotone,
  solar_magic_wand_2_bold_duotone,
  solar_notes_linear,
  solar_question_circle_bold_duotone,
} from '@edmicro/olkit-icons/solar';
import type { AiTool, AiToolGroup } from '../../../../../shared/models/home-teacher.types';

/** Nhóm công cụ AI kèm đích điều hướng do trang gắn vào nhóm. */
export type AiToolGroupView = AiToolGroup & { route: string };

/** Công cụ AI kèm đích của nhóm chứa nó — trang điều hướng theo đích này. */
export type AiToolView = AiTool & { route: string };

@Component({
  selector: 'app-ai-tool-groups',
  standalone: true,
  imports: [OlCard, OlButton, OlItem, OlIconShape],
  providers: [
    provideOlIcons({
      solar_book_2_bold_duotone,
      solar_calendar_mark_bold_duotone,
      solar_chart_2_bold_duotone,
      solar_chat_round_bold_duotone,
      solar_chat_round_dots_linear,
      solar_clipboard_check_bold_duotone,
      solar_clipboard_list_bold_duotone,
      solar_clipboard_text_bold_duotone,
      solar_eye_bold,
      solar_graph_new_bold_duotone,
      solar_lightbulb_bold_duotone,
      solar_magic_stick_3_bold_duotone,
      solar_magic_wand_2_bold_duotone,
      solar_notes_linear,
      solar_question_circle_bold_duotone,
    }),
  ],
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
