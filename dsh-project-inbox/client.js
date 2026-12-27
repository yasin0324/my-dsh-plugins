/* project inbox for DeepSeek Harness — Client half.
 *
 * Shadows the built-in workspace browser (`sidebar.workspaces`) at priority -1,
 * while leaving DSH's outer sidebar shell (brand, New Session, global panels,
 * Settings and rail/drawer geometry) intact. The bottom Settled dock stays
 * pinned above the sidebar footer. Disabling the plugin restores the shipped
 * ui-workspace browser.
 */
window.__ModuleLoader__.load({
  id: 'dsh-project-inbox',
  factory(require) {
    var React = require('react');
    var h = React.createElement;
    var useState = React.useState;
    var useEffect = React.useEffect;
    var useMemo = React.useMemo;
    var useRef = React.useRef;

    var NS = 'projectInbox';
    var STORAGE_KEY = 'dsh-project-inbox:state:v1';
    var DEFAULT_COLLAPSED = {
      pinned: false,
      active: false,
      working: false,
      snoozed: true,
      settled: true,
      archived: true,
    };
    var SECTION_KEYS = ['pinned', 'active', 'working', 'snoozed', 'settled', 'archived'];
    var HOUR = 60 * 60 * 1000;
    var DAY = 24 * HOUR;
    var SETTLED_PAGE = 8;

    var STRINGS = {
      zh: {
        title: '项目收件箱',
        expand: '展开项目收件箱',
        addWorkspace: '添加工作区',
        editWorkspace: '编辑工作区',
        newSessionInProject: '在 {project} 中新建会话',
        expandProject: '展开项目 {project}',
        collapseProject: '收起项目 {project}',
        filter: '筛选工作区',
        allWorkspaces: '所有工作区',
        showArchived: '显示已归档',
        filterHint: '可同时勾选多个工作区；不勾选任何工作区时显示全部。',
        searchPlaceholder: '搜索标题、内容与路径',
        searchLabel: '搜索会话',
        clearSearch: '清除搜索',
        searchResults: '搜索结果',
        searching: '正在搜索内容…',
        searchLocalOnly: '仅匹配标题与路径，内容索引暂不可用',
        searchIncomplete: '内容索引仍在更新，当前结果可能不完整',
        searchFailed: '内容搜索失败，当前只显示标题与路径匹配',
        showSearchMore: '再显示结果',
        searchEmpty: '没有找到匹配的会话',
        sectionPinned: '置顶',
        sectionActive: '活跃',
        sectionWorking: '运行中',
        sectionSnoozed: '稍后提醒',
        sectionSettled: '已收尾',
        sectionArchived: '已归档',
        newSession: '新会话',
        ungrouped: '未分组',
        loading: '正在载入会话…',
        empty: '还没有会话',
        emptyFiltered: '这个筛选下没有会话',
        clearFilter: '清除筛选',
        statusApproval: '等待审批',
        statusPlanReview: '等待确认计划',
        statusQuestion: '等待回答',
        statusFailed: '执行失败',
        statusUnread: '有新结果',
        statusWorking: '正在工作',
        statusArchived: '已归档',
        more: '更多操作',
        pin: '置顶',
        unpin: '取消置顶',
        settle: '收尾',
        quickSettle: '收尾（标记完成）',
        settleHint: '标记完成并收进底部',
        unsettle: '恢复活跃',
        archive: '归档',
        unarchive: '取消归档',
        wake: '现在唤醒',
        snoozeOneHour: '稍后 1 小时',
        snoozeFourHours: '稍后 4 小时',
        snoozeTomorrow: '明天 9:00',
        snoozeWeek: '1 周后',
        snoozeHeading: '稍后提醒',
        snooze: '稍后提醒…',
        back: '返回',
        undo: '撤销',
        showMore: '再显示 {count} 条',
        wakeAt: '将于 {when} 唤醒',
        noticePinned: '已置顶「{title}」',
        noticeUnpinned: '已取消置顶「{title}」',
        noticeSettled: '已收尾「{title}」',
        noticeUnsettled: '已恢复「{title}」',
        noticeSnoozed: '已将「{title}」稍后提醒，到 {when} 再出现',
        noticeWoken: '已唤醒「{title}」',
        noticeArchived: '已归档「{title}」',
        noticeUnarchived: '已取消归档「{title}」',
        noticeAddWorkspaceFailed: '添加工作区失败：{message}',
        noticeWorkspaceOpenFailed: '工作区已添加，但打开新会话失败：{message}',
        noticeActionFailed: '操作失败：{message}',
        noticeArchiveFailed: '无法归档：{message}',
        noticeArchivedOpen: '请先取消归档再打开这个会话',
        noticeStorageUnavailable: '无法保存本地状态；本次更改只在当前页面有效',
        errorSessionActive: '这个会话仍在运行，停止后才能归档',
        untitled: '未命名',
      },
      en: {
        title: 'Project inbox',
        expand: 'Expand Project inbox',
        addWorkspace: 'Add workspace',
        editWorkspace: 'Edit workspace',
        newSessionInProject: 'New session in {project}',
        expandProject: 'Expand project {project}',
        collapseProject: 'Collapse project {project}',
        filter: 'Filter workspaces',
        allWorkspaces: 'All workspaces',
        showArchived: 'Show archived',
        filterHint: 'Select one or more workspaces. With none selected, all workspaces are shown.',
        searchPlaceholder: 'Search titles, messages and paths',
        searchLabel: 'Search sessions',
        clearSearch: 'Clear search',
        searchResults: 'Search results',
        searching: 'Searching message contents…',
        searchLocalOnly: 'Matching titles and paths only; the content index is unavailable',
        searchIncomplete: 'The content index is still updating; results may be incomplete',
        searchFailed: 'Content search failed; showing title and path matches only',
        showSearchMore: 'Show more results',
        searchEmpty: 'No sessions match this search',
        sectionPinned: 'Pinned',
        sectionActive: 'Active',
        sectionWorking: 'Working',
        sectionSnoozed: 'Snoozed',
        sectionSettled: 'Settled',
        sectionArchived: 'Archived',
        newSession: 'New session',
        ungrouped: 'Ungrouped',
        loading: 'Loading sessions…',
        empty: 'No sessions yet',
        emptyFiltered: 'No sessions in this filter',
        clearFilter: 'Clear filters',
        statusApproval: 'Waiting for approval',
        statusPlanReview: 'Plan awaiting review',
        statusQuestion: 'Waiting for answer',
        statusFailed: 'Failed',
        statusUnread: 'New result',
        statusWorking: 'Working',
        statusArchived: 'Archived',
        more: 'More actions',
        pin: 'Pin',
        unpin: 'Unpin',
        settle: 'Settle',
        quickSettle: 'Settle (mark done)',
        settleHint: 'Mark done and move below',
        unsettle: 'Unsettle',
        archive: 'Archive',
        unarchive: 'Unarchive',
        wake: 'Wake now',
        snoozeOneHour: 'Snooze 1 hour',
        snoozeFourHours: 'Snooze 4 hours',
        snoozeTomorrow: 'Tomorrow at 9:00',
        snoozeWeek: 'Snooze 1 week',
        snoozeHeading: 'Snooze until',
        snooze: 'Snooze…',
        back: 'Back',
        undo: 'Undo',
        showMore: 'Show {count} more',
        wakeAt: 'Wakes {when}',
        noticePinned: 'Pinned “{title}”',
        noticeUnpinned: 'Unpinned “{title}”',
        noticeSettled: 'Settled “{title}”',
        noticeUnsettled: 'Restored “{title}”',
        noticeSnoozed: 'Snoozed “{title}” until {when}',
        noticeWoken: 'Woke “{title}”',
        noticeArchived: 'Archived “{title}”',
        noticeUnarchived: 'Unarchived “{title}”',
        noticeAddWorkspaceFailed: 'Could not add workspace: {message}',
        noticeWorkspaceOpenFailed: 'Workspace added, but opening a new session failed: {message}',
        noticeActionFailed: 'Action failed: {message}',
        noticeArchiveFailed: 'Could not archive: {message}',
        noticeArchivedOpen: 'Unarchive this session before opening it',
        noticeStorageUnavailable: 'Could not save local state; changes apply only until this page closes',
        errorSessionActive: 'This session is still running; stop it before archiving',
        untitled: 'Untitled',
      },
    };

    var ICON_PARTS = {
      search: [
        ['circle', { cx: 11, cy: 11, r: 7 }],
        ['path', { d: 'm20 20-3.6-3.6' }],
      ],
      plus: [
        ['path', { d: 'M12 5v14M5 12h14' }],
      ],
      sliders: [
        ['path', { d: 'M4 7h6M14 7h6M4 17h4M12 17h8M4 12h10M18 12h2' }],
        ['circle', { cx: 12, cy: 7, r: 2 }],
        ['circle', { cx: 10, cy: 17, r: 2 }],
        ['circle', { cx: 16, cy: 12, r: 2 }],
      ],
      chevronDown: [
        ['path', { d: 'm6 9 6 6 6-6' }],
      ],
      chevronRight: [
        ['path', { d: 'm9 6 6 6-6 6' }],
      ],
      chevronLeft: [
        ['path', { d: 'm15 6-6 6 6 6' }],
      ],
      pin: [
        ['path', { d: 'M9 3h6l-1.5 5 3 2.5V13H7.5v-2.5l3-2.5L9 3Z' }],
        ['path', { d: 'M12 13v8' }],
      ],
      check: [
        ['path', { d: 'm5 12 4 4 10-10' }],
      ],
      refresh: [
        ['path', { d: 'M4.5 10a7.5 7.5 0 0 1 12.7-4.7L20 8M20 4v4h-4' }],
        ['path', { d: 'M19.5 14a7.5 7.5 0 0 1-12.7 4.7L4 16M4 20v-4h4' }],
      ],
      clock: [
        ['circle', { cx: 12, cy: 12, r: 8.5 }],
        ['path', { d: 'M12 7v5l3 2' }],
      ],
      archive: [
        ['rect', { x: 4, y: 4, width: 16, height: 5, rx: 1.3 }],
        ['path', { d: 'M6 9v9.5A1.5 1.5 0 0 0 7.5 20h9a1.5 1.5 0 0 0 1.5-1.5V9' }],
        ['path', { d: 'M10 13h4' }],
      ],
      unarchive: [
        ['rect', { x: 4, y: 4, width: 16, height: 5, rx: 1.3 }],
        ['path', { d: 'M6 9v9.5A1.5 1.5 0 0 0 7.5 20h9a1.5 1.5 0 0 0 1.5-1.5V9' }],
        ['path', { d: 'm9 15 3-3 3 3M12 12v5' }],
      ],
      close: [
        ['path', { d: 'm6 6 12 12M18 6 6 18' }],
      ],
      more: [
        ['circle', { cx: 5, cy: 12, r: 1.5, fill: 'currentColor', stroke: 'none' }],
        ['circle', { cx: 12, cy: 12, r: 1.5, fill: 'currentColor', stroke: 'none' }],
        ['circle', { cx: 19, cy: 12, r: 1.5, fill: 'currentColor', stroke: 'none' }],
      ],
      inbox: [
        ['rect', { x: 5, y: 4, width: 14, height: 5, rx: 2 }],
        ['rect', { x: 5, y: 11, width: 14, height: 5, rx: 2 }],
        ['path', { d: 'M7 19h10' }],
      ],
      edit: [
        ['path', { d: 'm4 20 4.5-1 10-10-3.5-3.5-10 10L4 20Z' }],
        ['path', { d: 'm13.5 7 3.5 3.5' }],
      ],
      folder: [
        ['path', { d: 'M3.5 7.5A1.5 1.5 0 0 1 5 6h4l2 2h8a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5v-10Z' }],
      ],
      folderOpen: [
        ['path', { d: 'M3.5 8V6.5A1.5 1.5 0 0 1 5 5h4l2 2h7.5A1.5 1.5 0 0 1 20 8.5V10' }],
        ['path', { d: 'M4.2 10h16.1l-1.6 7.5A1.5 1.5 0 0 1 17.1 19H5a1.5 1.5 0 0 1-1.5-1.5L4.2 10Z' }],
      ],
    };

    function Icon(name, size) {
      var edge = size || 16;
      var parts = ICON_PARTS[name] || [];
      return h(
        'svg',
        {
          viewBox: '0 0 24 24',
          width: edge,
          height: edge,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
          focusable: 'false',
        },
        parts.map(function (part, index) {
          return h(part[0], Object.assign({ key: index }, part[1]));
        }),
      );
    }

    var CSS = `
.pi-root {
  position: relative;
  height: 100cqh;
  max-height: 100cqh;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  padding: 0 8px 8px;
  color: var(--dsw-alias-label-primary);
  font: inherit;
}
.pi-root *, .pi-root *::before, .pi-root *::after { box-sizing: border-box; }
.pi-root button, .pi-root input { font: inherit; }
.pi-root button:focus-visible, .pi-root input:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 1px;
}
.pi-head {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 2px 2px 7px 4px;
  flex: none;
}
.pi-heading {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 630;
  letter-spacing: -0.01em;
}
.pi-heading-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pi-count {
  flex: none;
  padding: 0 2px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 10.5px;
  font-weight: 500;
  line-height: 16px;
}
.pi-iconbtn {
  width: 28px;
  height: 28px;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
.pi-iconbtn:hover:not(:disabled), .pi-iconbtn[aria-expanded="true"] {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
.pi-iconbtn[data-active="true"] {
  background: var(--dsw-alias-appearance-selected-fill);
  color: var(--dsw-alias-brand-primary);
}
.pi-iconbtn:disabled { opacity: 0.45; cursor: default; }
.pi-search {
  height: 32px;
  flex: none;
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 8px;
  padding: 0 5px 0 9px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-tertiary);
}
.pi-search:focus-within {
  border-color: var(--dsw-alias-border-selected);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent);
}
.pi-search input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
}
.pi-search input::placeholder { color: var(--dsw-alias-label-tertiary); opacity: 1; }
.pi-search input:focus-visible { outline: 0; }
.pi-search-clear {
  width: 22px;
  height: 22px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
}
.pi-search-clear:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
.pi-filter-panel {
  flex: none;
  max-height: 38%;
  overflow: auto;
  margin: 0 0 8px;
  padding: 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 6px 18px var(--dsw-alias-bg-mask-1);
}
.pi-filter-hint {
  margin: 0 2px 7px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 1.45;
}
.pi-filter-all {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 6px 7px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  text-align: left;
  cursor: pointer;
}
.pi-filter-all:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.pi-check {
  width: 15px;
  height: 15px;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: 4px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-on-color);
}
.pi-check[data-checked="true"] {
  border-color: var(--dsw-alias-brand-primary);
  background: var(--dsw-alias-brand-primary);
}
.pi-filter-row {
  display: flex;
  align-items: center;
  gap: 3px;
}
.pi-filter-item {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 6px 7px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  text-align: left;
  cursor: pointer;
}
.pi-filter-item:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.pi-filter-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pi-filter-edit {
  width: 26px;
  height: 26px;
  flex: none;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
}
.pi-filter-edit:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.pi-filter-divider {
  height: 1px;
  margin: 6px 2px;
  background: var(--dsw-alias-border-l1);
}
.pi-scroll {
  flex: 1;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0 1px 8px;
  scrollbar-width: thin;
  scrollbar-color: var(--dsw-alias-scrollbar-bg-l1) transparent;
}
.pi-scroll-inner {
  display: flex;
  flex-direction: column;
  min-height: 100%;
}
.pi-scroll-inner > * { flex: none; }
.pi-scroll-tail {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.pi-scroll::-webkit-scrollbar { width: 6px; }
.pi-scroll::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: var(--dsw-alias-scrollbar-bg-l1);
}
.pi-section + .pi-section { margin-top: 5px; }
.pi-sec-head {
  width: 100%;
  height: 28px;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 0 5px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
  font-weight: 650;
  letter-spacing: 0.02em;
  cursor: pointer;
}
.pi-sec-head:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.pi-sec-chevron { flex: none; color: var(--dsw-alias-label-tertiary); }
.pi-sec-title { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pi-sec-count {
  min-width: 18px;
  margin-left: auto;
  padding: 1px 6px;
  border-radius: 999px;
  color: var(--dsw-alias-label-tertiary);
  background: var(--dsw-alias-bg-layer-2);
  font-size: 10.5px;
  font-weight: 600;
  line-height: 16px;
  text-align: center;
}
.pi-rows { display: flex; flex-direction: column; gap: 2px; padding: 1px 0 3px; }
.pi-projects { display: flex; flex-direction: column; gap: 2px; padding: 0 0 2px; }
.pi-project { min-width: 0; }
.pi-project-head {
  display: flex;
  align-items: center;
  gap: 1px;
  min-width: 0;
  padding-right: 1px;
}
.pi-project-toggle {
  flex: 1;
  min-width: 0;
  height: 28px;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 0 6px 0 4px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-size: 11.8px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}
.pi-project-toggle:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.pi-folder-icon { flex: none; display: inline-flex; color: var(--dsw-alias-label-tertiary); }
.pi-project-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pi-project-count {
  margin-left: auto;
  padding: 0 4px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 10.5px;
  font-weight: 500;
  line-height: 16px;
  text-align: center;
}
.pi-project-dot {
  width: 7px;
  height: 7px;
  flex: none;
  border-radius: 50%;
  background: var(--dsw-alias-border-l3);
}
.pi-project-dot[data-tone="waiting"] { background: var(--dsw-alias-state-warn-primary); }
.pi-project-dot[data-tone="error"] { background: var(--dsw-alias-state-error-primary); }
.pi-project-dot[data-tone="unread"] { background: var(--dsw-alias-state-success-primary); }
.pi-project-dot[data-tone="working"] { background: var(--dsw-alias-state-business-primary); }
.pi-project-add {
  width: 24px;
  height: 24px;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
  opacity: 0.58;
}
.pi-project-head:hover .pi-project-add, .pi-project-add:focus-visible { opacity: 1; }
.pi-project-add:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.pi-project-rows {
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin: 0 0 3px 7px;
  padding: 0 0 1px 7px;
  border-left: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1) 72%, transparent);
}
.pi-card {
  position: relative;
  border: 0;
  border-radius: 10px;
  background: transparent;
  overflow: visible;
  --pi-tone: var(--dsw-alias-label-tertiary);
  --pi-rail: transparent;
  transition: background 120ms ease;
}
.pi-card[data-tone="waiting"] { --pi-tone: var(--dsw-alias-state-warn-primary); --pi-rail: var(--dsw-alias-state-warn-primary); }
.pi-card[data-tone="error"] { --pi-tone: var(--dsw-alias-state-error-primary); --pi-rail: var(--dsw-alias-state-error-primary); }
.pi-card[data-tone="unread"] { --pi-tone: var(--dsw-alias-state-success-primary); --pi-rail: var(--dsw-alias-state-success-primary); }
.pi-card[data-tone="working"] { --pi-tone: var(--dsw-alias-state-business-primary); --pi-rail: var(--dsw-alias-state-business-primary); }
.pi-card[data-tone="pinned"] { --pi-tone: var(--dsw-alias-brand-primary); --pi-rail: var(--dsw-alias-brand-primary); }
.pi-card:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}
.pi-card[data-selected="true"] {
  background: var(--dsw-alias-appearance-selected-fill);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-border-selected) 55%, transparent);
}
.pi-card[data-kind="slim"] {
  border-radius: 8px;
}
.pi-card[data-kind="slim"]:hover { background: var(--dsw-alias-interactive-bg-hover); }
.pi-card[data-kind="slim"][data-selected="true"] {
  background: var(--dsw-alias-appearance-selected-fill);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-border-selected) 55%, transparent);
}
.pi-cardrail {
  position: absolute;
  left: 2px;
  top: 9px;
  bottom: 9px;
  width: 2px;
  border-radius: 999px;
  background: var(--pi-rail);
  pointer-events: none;
  opacity: 0.92;
}
.pi-cardrow { position: relative; }
.pi-card[data-kind="slim"] .pi-cardrow {
  display: flex;
  align-items: center;
}
.pi-main {
  width: 100%;
  display: block;
  padding: 8px 34px 7px 12px;
  border: 0;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}
.pi-card[data-quick="true"] .pi-main { padding-right: 58px; }
.pi-card[data-kind="slim"] .pi-main {
  flex: 1;
  min-width: 0;
  height: 32px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 4px 0 10px;
}
.pi-card[data-archived="true"] .pi-main { color: var(--dsw-alias-label-tertiary); }
.pi-title-row { min-width: 0; display: flex; align-items: center; gap: 5px; }
.pi-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  display: block;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  line-height: 1.38;
  font-weight: 500;
}
.pi-card[data-unread="true"] .pi-title { font-weight: 650; }
.pi-card button:focus-visible { outline-offset: -2px; }
.pi-card[data-kind="slim"] .pi-title {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.35;
}
.pi-pinmark { flex: none; color: var(--dsw-alias-brand-primary); }
.pi-meta {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 3px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 15px;
}
.pi-status {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 1px 5px 1px 4px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 5px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font-size: 10.5px;
  font-weight: 600;
  line-height: 14px;
}
.pi-status-dot {
  width: 6px;
  height: 6px;
  flex: none;
  border-radius: 50%;
  background: var(--pi-tone);
}
.pi-ws { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pi-time {
  flex: none;
  white-space: nowrap;
  font-size: 12px;
  line-height: 15px;
  font-variant-numeric: tabular-nums;
}
.pi-card[data-kind="slim"] .pi-time { margin-left: auto; }
.pi-more, .pi-quick {
  position: absolute;
  top: 7px;
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
  opacity: 0.55;
}
.pi-more { right: 5px; }
.pi-quick {
  right: 30px;
  opacity: 0;
  pointer-events: none;
}
.pi-card:hover .pi-quick, .pi-card:focus-within .pi-quick, .pi-quick:focus-visible {
  opacity: 1;
  pointer-events: auto;
}
.pi-more:hover, .pi-more[aria-expanded="true"], .pi-quick:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
  opacity: 1;
}
.pi-quick:hover { color: var(--dsw-alias-state-success-primary); }
.pi-card[data-kind="slim"] .pi-more {
  position: static;
  flex: none;
  width: 24px;
  height: 24px;
  margin: 0 4px 0 1px;
  border-radius: 6px;
}
.pi-menu {
  position: absolute;
  top: 31px;
  right: 4px;
  z-index: 50;
  width: 192px;
  max-width: calc(100% - 8px);
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 4px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 12px;
  background: var(--dsw-alias-bg-overlay);
  box-shadow: 0 10px 28px var(--dsw-alias-bg-mask-2);
}
.pi-menu[data-placement="up"] { top: auto; bottom: 30px; }
.pi-menu-item {
  width: 100%;
  min-height: 30px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 8px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  text-align: left;
  cursor: pointer;
}
.pi-menu-item:hover:not(:disabled), .pi-menu-item:focus-visible {
  background: var(--dsw-alias-interactive-bg-hover);
  outline-offset: -2px;
}
.pi-menu-item:disabled { opacity: 0.45; cursor: default; }
.pi-menu-icon {
  width: 16px;
  height: 16px;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--dsw-alias-label-tertiary);
}
.pi-menu-item[data-tone="danger"] .pi-menu-icon { color: var(--dsw-alias-state-error-primary); }
.pi-menu-copy {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.pi-menu-label { font-size: 12px; font-weight: 500; line-height: 16px; }
.pi-menu-hint {
  overflow: hidden;
  color: var(--dsw-alias-label-tertiary);
  font-size: 10.2px;
  line-height: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pi-menu-arrow { flex: none; display: inline-flex; color: var(--dsw-alias-label-tertiary); }
.pi-menu-sep {
  height: 1px;
  margin: 4px 5px;
  background: var(--dsw-alias-border-l1);
}
.pi-menu-heading {
  padding: 5px 8px 3px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
}
.pi-searchnote {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 2px 4px 7px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 1.4;
}
.pi-result {
  width: 100%;
  display: block;
  margin: 0 0 5px;
  padding: 8px 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 10px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 82%, transparent);
  color: inherit;
  text-align: left;
  cursor: pointer;
}
.pi-result:hover {
  border-color: var(--dsw-alias-border-l2);
  background: var(--dsw-alias-card-fill-hover);
}
.pi-result[data-archived="true"] { cursor: default; color: var(--dsw-alias-label-tertiary); }
.pi-result-main {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: inherit;
}
.pi-result-title {
  display: flex;
  align-items: baseline;
  gap: 6px;
  font-size: 12px;
  font-weight: 620;
  line-height: 1.35;
}
.pi-result-title span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pi-result-title .pi-time { margin-left: auto; color: var(--dsw-alias-label-tertiary); font-size: 12px; font-weight: 500; }
.pi-snippet {
  margin-top: 3px;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 1.42;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}
.pi-snippet mark {
  border-radius: 2px;
  padding: 0 1px;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, transparent);
  color: var(--dsw-alias-label-primary);
}
.pi-result-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 10.5px;
}
.pi-result-meta .pi-ws { flex: 1; }
.pi-restore {
  margin-left: auto;
  height: 22px;
  padding: 0 7px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 6px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  font-size: 10.5px;
  cursor: pointer;
}
.pi-restore:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.pi-showmore {
  width: 100%;
  height: 28px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  cursor: pointer;
}
.pi-showmore:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-secondary); }
.pi-showmore:disabled { opacity: 0.55; cursor: default; }
.pi-bottom {
  position: relative;
  margin: 0;
  padding: 0;
  border-top: 1px solid var(--dsw-alias-border-l1);
  border-radius: 0;
  background: var(--dsw-specific-sidebar-fill);
  box-shadow: none;
  pointer-events: auto;
}
.pi-shelf-head {
  height: 32px;
  padding-left: 6px;
  padding-right: 6px;
}
.pi-shelf-rows {
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 1px 1px 2px;
}
.pi-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 28px 12px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 1.5;
  text-align: center;
}
.pi-empty-icon {
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-tertiary);
}
.pi-textbtn {
  padding: 3px 8px;
  border: 0;
  border-radius: 6px;
  background: var(--dsw-alias-button-ghost-active-fill);
  color: var(--dsw-alias-brand-primary);
  font-size: 11px;
  cursor: pointer;
}
.pi-textbtn:hover { background: var(--dsw-alias-button-ghost-active-hover); }
.pi-notice {
  flex: none;
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 5px;
  padding: 7px 8px 7px 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 9px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 1.4;
}
.pi-notice[data-tone="error"] {
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 38%, var(--dsw-alias-border-l1));
  color: var(--dsw-alias-state-error-primary);
}
.pi-notice-text { flex: 1; min-width: 0; }
.pi-notice .pi-textbtn { flex: none; }
.pi-rail {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 4px 0;
}
.pi-railbtn {
  position: relative;
  width: 100%;
  height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
.pi-railbtn:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.pi-railcount {
  position: absolute;
  top: 2px;
  right: 4px;
  min-width: 15px;
  padding: 0 3px;
  border-radius: 999px;
  background: var(--dsw-alias-brand-primary);
  color: var(--dsw-alias-label-on-color);
  font-size: 9.5px;
  font-weight: 700;
  line-height: 15px;
  text-align: center;
}
@media (hover: none) {
  .pi-quick { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .pi-card { transition: none; }
}
`;

    function emptyStore() {
      return {
        v: 3,
        workspaces: null,
        showArchived: false,
        collapsed: Object.assign({}, DEFAULT_COLLAPSED),
        settled: {},
        snoozed: {},
      };
    }

    function isPlainObject(value) {
      return value !== null && typeof value === 'object' && !Array.isArray(value);
    }

    function finite(value) {
      return typeof value === 'number' && Number.isFinite(value);
    }

    function normalizeStore(input) {
      var next = emptyStore();
      if (!isPlainObject(input)) return next;
      if (Array.isArray(input.workspaces)) {
        var seen = {};
        var ids = [];
        input.workspaces.forEach(function (id) {
          if (typeof id === 'string' && id !== '' && !seen[id]) {
            seen[id] = true;
            ids.push(id);
          }
        });
        next.workspaces = ids.length > 0 ? ids : null;
      }
      next.showArchived = input.showArchived === true;
      if (isPlainObject(input.collapsed)) {
        Object.keys(input.collapsed).forEach(function (key) {
          if (typeof input.collapsed[key] !== 'boolean') return;
          if (SECTION_KEYS.indexOf(key) !== -1 || key.indexOf('project:') === 0) {
            next.collapsed[key] = input.collapsed[key];
          }
        });
      }
      if (input.v !== 2 && input.v !== 3) next.collapsed.settled = true;
      if (input.v !== 3) next.collapsed.snoozed = true;
      if (isPlainObject(input.settled)) {
        Object.keys(input.settled).forEach(function (id) {
          var row = input.settled[id];
          if (isPlainObject(row) && finite(row.at) && finite(row.updatedAt)) {
            next.settled[id] = { at: row.at, updatedAt: row.updatedAt };
          }
        });
      }
      if (isPlainObject(input.snoozed)) {
        Object.keys(input.snoozed).forEach(function (id) {
          var row = input.snoozed[id];
          if (isPlainObject(row) && finite(row.until) && finite(row.at) && finite(row.updatedAt)) {
            next.snoozed[id] = {
              until: row.until,
              at: row.at,
              updatedAt: row.updatedAt,
              unread: row.unread === true,
              running: row.running === true,
            };
          }
        });
      }
      return next;
    }

    function readStore() {
      try {
        var raw = window.localStorage.getItem(STORAGE_KEY);
        return raw === null ? emptyStore() : normalizeStore(JSON.parse(raw));
      } catch (error) {
        return emptyStore();
      }
    }

    function writeStore(store) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
        return true;
      } catch (error) {
        return false;
      }
    }

    function getCurrentSessionId(list) {
      var rows = list && list.byId && isPlainObject(list.byId) ? Object.keys(list.byId).map(function (id) { return list.byId[id]; }) : [];
      var session = null;
      for (var i = 0; i < rows.length; i++) {
        var row = rows[i];
        if (row && row.retainedBy && row.retainedBy.mainView > 0) {
          session = row;
          break;
        }
      }
      var seen = {};
      while (session && (session.origin === 'subagent' || session.origin === 'side') && session.parentId && !seen[session.id]) {
        seen[session.id] = true;
        session = list.byId[session.parentId];
      }
      return session ? session.id : undefined;
    }

    function classifySection(facts) {
      if (facts.archived) return 'archived';
      if (facts.blank) return 'active';
      if (facts.pinned) return 'pinned';
      if (facts.snoozed) return 'snoozed';
      if (facts.attention) return 'active';
      if (facts.running) return 'working';
      if (facts.settled) return 'settled';
      return 'active';
    }

    function deriveViewState(input) {
      var session = input.session;
      var status = input.status || {};
      var pendingKind = status.pendingInteraction && status.pendingInteraction.kind
        ? status.pendingInteraction.kind
        : undefined;
      var completionUnread = !!status.completionUnread;
      var completionFailed = !!(completionUnread && status.completionFailed);
      var runningNow = !!(status.running || session.running) || (input.runningChildren || 0) > 0;
      var archived = !!input.archived;
      var pinned = !session.blank && !archived && !!input.pinned;
      var settledEntry = input.settledEntry;
      var snoozeEntry = input.snoozeEntry;
      var settled = !!(settledEntry && !session.blank && !pinned && !archived
        && !pendingKind && !runningNow
        && (session.updatedAt || 0) <= settledEntry.updatedAt + 250
        && settledEntry.at > 0);
      var snoozeWakesEarly = !!(snoozeEntry && (
        pendingKind
        || (session.updatedAt || 0) > snoozeEntry.updatedAt + 250
        || (completionUnread && !snoozeEntry.unread)
        || (runningNow && !snoozeEntry.running)
      ));
      var snoozed = !!(snoozeEntry && !session.blank && !pinned && !archived
        && snoozeEntry.until > input.now && !snoozeWakesEarly);
      var attention = !settled && (!!pendingKind || completionUnread);
      var section = classifySection({
        archived: archived,
        blank: session.blank,
        pinned: pinned,
        snoozed: snoozed,
        attention: attention,
        running: runningNow,
        settled: settled,
      });
      return {
        pinned: pinned,
        archived: archived,
        running: runningNow,
        pendingKind: pendingKind,
        completionUnread: completionUnread,
        completionFailed: completionFailed,
        attentionRank: pendingKind ? 0 : completionFailed ? 1 : completionUnread ? 2 : session.blank ? -1 : 3,
        section: section,
        settled: settled,
        snoozed: snoozed,
        tone: pendingKind ? 'waiting'
          : completionFailed ? 'error'
            : (completionUnread && !settled) ? 'unread'
              : runningNow ? 'working'
                : pinned ? 'pinned'
                  : 'idle',
        unreadBold: !settled && !snoozed && completionUnread,
      };
    }

    function tomorrowAtNine(now) {
      var date = new Date(now);
      date.setDate(date.getDate() + 1);
      date.setHours(9, 0, 0, 0);
      return date.getTime();
    }

    function formatDistance(target, now, localeTag) {
      var diff = target - now;
      var abs = Math.abs(diff);
      var formatter;
      try {
        formatter = new Intl.RelativeTimeFormat(localeTag || 'en', { numeric: 'auto' });
      } catch (error) {
        formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
      }
      if (abs < 60 * 1000) return formatter.format(0, 'second');
      if (abs < HOUR) return formatter.format(Math.round(diff / (60 * 1000)), 'minute');
      if (abs < DAY) return formatter.format(Math.round(diff / HOUR), 'hour');
      if (abs < 7 * DAY) return formatter.format(Math.round(diff / DAY), 'day');
      return formatter.format(Math.round(diff / (7 * DAY)), 'week');
    }

    function formatDateTime(at, localeTag) {
      try {
        return new Intl.DateTimeFormat(localeTag || 'en', {
          month: 'short',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
        }).format(new Date(at));
      } catch (error) {
        return new Date(at).toLocaleString();
      }
    }

    function basename(path) {
      if (typeof path !== 'string') return '';
      var parts = path.replace(/[\\\\/]+$/, '').split(/[\\\\/]/);
      return parts[parts.length - 1] || path;
    }

    function sanitizeQueryValue(value) {
      return String(value || '').replace(/\0/g, '').slice(0, 500);
    }

    function messageOf(error) {
      if (error && typeof error.message === 'string' && error.message.trim() !== '') return error.message;
      if (typeof error === 'string' && error.trim() !== '') return error;
      return '';
    }

    function highlightText(text, spans) {
      if (!Array.isArray(spans) || spans.length === 0) return text;
      var result = [];
      var cursor = 0;
      spans.forEach(function (span, index) {
        var start = Math.max(cursor, Math.max(0, Number(span.start) || 0));
        var end = Math.min(text.length, Math.max(start, Number(span.end) || 0));
        if (start > cursor) result.push(text.slice(cursor, start));
        if (end > start) result.push(h('mark', { key: 'h' + index }, text.slice(start, end)));
        cursor = Math.max(cursor, end);
      });
      if (cursor < text.length) result.push(text.slice(cursor));
      return result;
    }

    function ProjectInboxSidebar(props) {
      var t = props.t;
      var wide = props.wide !== false;
      var collapsed = props.collapsed === true;
      var expandSidebar = props.expandSidebar;
      var useSessions = props.useSessions;
      var useSessionStatus = props.useSessionStatus;
      var useWorkspaces = props.useWorkspaces;
      var usePanelInfo = props.usePanelInfo;
      var useSectionScroller = props.useSectionScroller;
      var openSession = props.openSession;
      var archiveSession = props.archiveSession;
      var unarchiveSession = props.unarchiveSession;
      var pinSession = props.pinSession;
      var unpinSession = props.unpinSession;
      var pickDirectory = props.pickDirectory;
      var openWorkspace = props.openWorkspace;
      var editWorkspace = props.editWorkspace;
      var startSession = props.startSession;
      var createWorkspace = props.createWorkspace;
      var searchSessions = props.searchSessions;

      var sectionScroller = useSectionScroller();
      var bindScrollerRef = sectionScroller && sectionScroller.bindScrollerRef;
      var list = useSessions(function (state) { return state; });
      var statuses = useSessionStatus(function (state) { return state; });
      var workspaceSnapshot = useWorkspaces(function (state) { return state; });
      var panelActive = usePanelInfo(function (info) { return !!(info && info.activePanelId !== null); });

      var initialStore = useState(readStore);
      var store = initialStore[0];
      var setStore = initialStore[1];
      var nowState = useState(Date.now());
      var now = nowState[0];
      var setNow = nowState[1];
      var queryState = useState('');
      var query = queryState[0];
      var setQuery = queryState[1];
      var filterOpenState = useState(false);
      var filterOpen = filterOpenState[0];
      var setFilterOpen = filterOpenState[1];
      var openMenuState = useState(null);
      var openMenu = openMenuState[0];
      var setOpenMenu = openMenuState[1];
      var menuModeState = useState('main');
      var menuMode = menuModeState[0];
      var setMenuMode = menuModeState[1];
      var menuLayoutState = useState(null);
      var menuLayout = menuLayoutState[0];
      var setMenuLayout = menuLayoutState[1];
      var viewportHeightState = useState(null);
      var viewportHeight = viewportHeightState[0];
      var setViewportHeight = viewportHeightState[1];
      var busyState = useState(null);
      var busyId = busyState[0];
      var setBusyId = busyState[1];
      var addBusyState = useState(false);
      var addBusy = addBusyState[0];
      var setAddBusy = addBusyState[1];
      var noticeState = useState(null);
      var notice = noticeState[0];
      var setNotice = noticeState[1];
      var remoteState = useState({});
      var remoteHits = remoteState[0];
      var setRemoteHits = remoteState[1];
      var searchState = useState('idle');
      var searchBusy = searchState[0];
      var setSearchBusy = searchState[1];
      var searchNoteState = useState('');
      var searchNote = searchNoteState[0];
      var setSearchNote = searchNoteState[1];
      var remoteMoreState = useState(false);
      var remoteHasMore = remoteMoreState[0];
      var setRemoteHasMore = remoteMoreState[1];
      var searchDisplayState = useState(20);
      var searchDisplay = searchDisplayState[0];
      var setSearchDisplay = searchDisplayState[1];
      var searchMoreAbortRef = useRef(null);
      var settledLimitState = useState(SETTLED_PAGE);
      var settledLimit = settledLimitState[0];
      var setSettledLimit = settledLimitState[1];
      var noticeTimerRef = useRef(null);
      var scrollRef = useRef(null);
      var rootRef = useRef(null);
      var storageWarnedRef = useRef(false);

      function clearNotice() {
        if (noticeTimerRef.current !== null) {
          window.clearTimeout(noticeTimerRef.current);
          noticeTimerRef.current = null;
        }
        setNotice(null);
      }

      function showNotice(text, tone, undo) {
        if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
        var next = { id: Date.now() + Math.random(), text: text, tone: tone || 'info', undo: undo || null };
        setNotice(next);
        noticeTimerRef.current = window.setTimeout(function () {
          setNotice(function (current) { return current && current.id === next.id ? null : current; });
          noticeTimerRef.current = null;
        }, 6500);
      }

      useEffect(function () {
        if (!writeStore(store) && !storageWarnedRef.current) {
          storageWarnedRef.current = true;
          showNotice(t('noticeStorageUnavailable'), 'error', null);
        }
      }, [store]);

      useEffect(function () {
        var timer = window.setInterval(function () { setNow(Date.now()); }, 15000);
        return function () { window.clearInterval(timer); };
      }, []);

      useEffect(function () {
        function onStorage(event) {
          if (event.key === STORAGE_KEY) setStore(readStore());
        }
        window.addEventListener('storage', onStorage);
        return function () { window.removeEventListener('storage', onStorage); };
      }, []);

      useEffect(function () {
        var rootEl = rootRef.current;
        if (!rootEl) return undefined;
        var scroller = rootEl.parentElement;
        while (scroller && scroller !== document.documentElement) {
          var overflowY = window.getComputedStyle(scroller).overflowY;
          if (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') break;
          scroller = scroller.parentElement;
        }
        if (scroller === document.documentElement) scroller = null;
        function measureViewport() {
          var top = rootEl.getBoundingClientRect().top;
          var bottom = scroller ? scroller.getBoundingClientRect().bottom : window.innerHeight;
          var available = Math.max(220, Math.floor(bottom - top));
          setViewportHeight(function (previous) { return previous === available ? previous : available; });
        }
        if (scroller && scroller.scrollTop > 0) scroller.scrollTop = 0;
        measureViewport();
        window.addEventListener('resize', measureViewport);
        if (scroller) scroller.addEventListener('scroll', measureViewport, { passive: true });
        var observer = scroller && typeof window.ResizeObserver === 'function'
          ? new window.ResizeObserver(measureViewport)
          : null;
        if (observer && scroller) observer.observe(scroller);
        return function () {
          window.removeEventListener('resize', measureViewport);
          if (scroller) scroller.removeEventListener('scroll', measureViewport);
          if (observer) observer.disconnect();
        };
      }, []);

      useEffect(function () {
        return function () {
          if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
          if (searchMoreAbortRef.current) searchMoreAbortRef.current.abort();
        };
      }, []);

      var snapshot = isPlainObject(workspaceSnapshot) ? workspaceSnapshot : {};
      var dataReady = snapshot.phase === 'ready' && snapshot.state !== 'loading' && !!list && list.phase === 'ready';
      var normalizedQuery = sanitizeQueryValue(query).trim();
      useEffect(function () {
        if (searchMoreAbortRef.current) {
          searchMoreAbortRef.current.abort();
          searchMoreAbortRef.current = null;
        }
        if (normalizedQuery === '' || !dataReady) {
          setRemoteHits({});
          setRemoteHasMore(false);
          setSearchDisplay(20);
          setSearchBusy('idle');
          setSearchNote('');
          return undefined;
        }
        var controller = new AbortController();
        setRemoteHits({});
        setRemoteHasMore(false);
        setSearchDisplay(20);
        setSearchBusy('searching');
        setSearchNote('');
        var timer = window.setTimeout(function () {
          (async function () {
            var archived = store.showArchived ? 'include' : 'exclude';
            var attempts = 0;
            var pause = 1500;
            async function run(continuation) {
              var doneFrame = null;
              try {
                var request = { query: normalizedQuery, archived: archived };
                if (continuation) request.continuation = true;
                var stream = searchSessions(request, controller.signal);
                for await (var frame of stream) {
                  if (controller.signal.aborted) return;
                  if (frame && frame.type === 'matches' && Array.isArray(frame.items)) {
                    setRemoteHits(function (previous) {
                      var next = Object.assign({}, previous);
                      frame.items.forEach(function (item) {
                        if (item && typeof item.sessionId === 'string') next[item.sessionId] = item;
                      });
                      return next;
                    });
                  } else if (frame && frame.type === 'done') {
                    doneFrame = frame;
                    var available = frame.available !== false;
                    setRemoteHasMore(available && frame.hasMore === true);
                    setSearchNote(!available
                      ? t('searchLocalOnly')
                      : frame.complete === false ? t('searchIncomplete') : '');
                  }
                }
                if (controller.signal.aborted || !doneFrame || doneFrame.available === false) return;
                if (doneFrame.complete === false && !doneFrame.hasMore && attempts < 3) {
                  attempts += 1;
                  var currentPause = pause;
                  pause *= 2;
                  await new Promise(function (resolve) {
                    var waitTimer = window.setTimeout(resolve, currentPause);
                    controller.signal.addEventListener('abort', function () {
                      window.clearTimeout(waitTimer);
                      resolve();
                    }, { once: true });
                  });
                  if (!controller.signal.aborted) await run(true);
                }
              } catch (error) {
                if (!controller.signal.aborted) {
                  setSearchNote(t('searchFailed'));
                  setSearchBusy('idle');
                }
              }
            }
            await run(false);
            if (!controller.signal.aborted) setSearchBusy('idle');
          })();
        }, 160);
        return function () {
          window.clearTimeout(timer);
          controller.abort();
        };
      }, [normalizedQuery, store.showArchived, dataReady]);

      var workspaceItems = Array.isArray(snapshot.items) ? snapshot.items : [];
      var archivedIds = Array.isArray(snapshot.archivedSessionIds) ? snapshot.archivedSessionIds : [];
      var pinnedIds = Array.isArray(snapshot.pinnedSessionIds) ? snapshot.pinnedSessionIds : [];
      var archivedSet = new Set(archivedIds);
      var pinnedSet = new Set(pinnedIds);
      var pinnedOrder = new Map();
      pinnedIds.forEach(function (id, index) { pinnedOrder.set(id, index); });
      var workspaceBySession = new Map();
      workspaceItems.forEach(function (workspace) {
        if (workspace && Array.isArray(workspace.sessionIds)) {
          workspace.sessionIds.forEach(function (id) { workspaceBySession.set(id, workspace); });
        }
      });

      var selectedWorkspaceIds = Array.isArray(store.workspaces) ? store.workspaces : [];
      var availableWorkspaceIds = new Set(workspaceItems.map(function (workspace) { return workspace.workspaceId; }));
      var validSelected = selectedWorkspaceIds.filter(function (id) { return availableWorkspaceIds.has(id); });
      var filterSet = selectedWorkspaceIds.length > 0 && validSelected.length > 0 ? new Set(validSelected) : null;
      var hasFilter = filterSet !== null || store.showArchived;
      var currentSessionId = getCurrentSessionId(list);
      var localeTag = typeof document !== 'undefined' && document.documentElement.lang
        ? document.documentElement.lang
        : (typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'en');

      function getStatus(id) {
        if (!statuses || typeof statuses.get !== 'function') return undefined;
        return statuses.get(id);
      }

      function runningChildren(id) {
        var projection = list && list.projectionsBySession ? list.projectionsBySession[id] : undefined;
        var catalog = projection && projection.values ? projection.values.subagentCatalog : undefined;
        if (!Array.isArray(catalog)) return 0;
        var count = 0;
        catalog.forEach(function (child) {
          if (!child || typeof child.id !== 'string') return;
          var childStatus = getStatus(child.id);
          var running = childStatus && typeof childStatus.running === 'boolean'
            ? childStatus.running
            : !!(list.byId[child.id] && list.byId[child.id].running);
          if (running) count += 1;
        });
        return count;
      }

      var sessionIds = list && Array.isArray(list.ids) ? list.ids : [];
      var baseSessions = [];
      if (dataReady) {
        sessionIds.forEach(function (id) {
          var session = list.byId ? list.byId[id] : undefined;
          if (!session) return;
          if (session.origin === 'subagent' || session.origin === 'side') return;
          if (session.blank && session.id !== currentSessionId) return;
          baseSessions.push(session);
        });
      }

      function buildView(session) {
        var status = getStatus(session.id);
        var children = runningChildren(session.id);
        var workspace = workspaceBySession.get(session.id);
        var workspaceTitle = workspace
          ? (workspace.title || basename(workspace.path) || t('untitled'))
          : t('ungrouped');
        var title = session.blank ? t('newSession') : (session.title || session.displayTitle || t('untitled'));
        var settledEntry = store.settled[session.id];
        var snoozeEntry = store.snoozed[session.id];
        var derived = deriveViewState({
          session: session,
          status: status,
          pinned: pinnedSet.has(session.id),
          archived: archivedSet.has(session.id),
          runningChildren: children,
          settledEntry: settledEntry,
          snoozeEntry: snoozeEntry,
          now: now,
        });
        return {
          session: session,
          id: session.id,
          title: title,
          blank: session.blank,
          runningChildren: children,
          workspace: workspace,
          workspaceTitle: workspaceTitle,
          settledAt: settledEntry ? settledEntry.at : 0,
          snoozedUntil: snoozeEntry ? snoozeEntry.until : 0,
          selected: !panelActive && session.id === currentSessionId,
          pinned: derived.pinned,
          archived: derived.archived,
          running: derived.running,
          pendingKind: derived.pendingKind,
          completionUnread: derived.completionUnread,
          completionFailed: derived.completionFailed,
          attentionRank: derived.attentionRank,
          section: derived.section,
          settled: derived.settled,
          snoozed: derived.snoozed,
          tone: derived.tone,
          unreadBold: derived.unreadBold,
        };
      }

      var allViews = baseSessions.map(buildView);
      var filteredViews = allViews.filter(function (view) {
        if (filterSet === null) return true;
        return !!(view.workspace && filterSet.has(view.workspace.workspaceId));
      });

      useEffect(function () {
        if (!dataReady) return;
        var removeSnooze = [];
        var patchSnooze = {};
        Object.keys(store.snoozed).forEach(function (id) {
          var entry = store.snoozed[id];
          var session = list && list.byId ? list.byId[id] : undefined;
          if (!session) return;
          var status = getStatus(id);
          var pending = !!(status && status.pendingInteraction);
          var unread = !!(status && status.completionUnread);
          var running = !!((status && status.running) || session.running || runningChildren(id) > 0);
          var changed = (session.updatedAt || 0) > entry.updatedAt + 250;
          var earlyUnread = unread && !entry.unread;
          var earlyRunning = running && !entry.running;
          if (entry.until <= now || pending || changed || earlyUnread || earlyRunning) {
            removeSnooze.push(id);
          } else if ((!running && entry.running) || (!unread && entry.unread)) {
            patchSnooze[id] = { running: running, unread: unread };
          }
        });
        if (removeSnooze.length === 0 && Object.keys(patchSnooze).length === 0) return;
        setStore(function (previous) {
          var nextSnoozed = Object.assign({}, previous.snoozed);
          var changed = false;
          removeSnooze.forEach(function (id) {
            if (nextSnoozed[id]) {
              delete nextSnoozed[id];
              changed = true;
            }
          });
          Object.keys(patchSnooze).forEach(function (id) {
            if (!nextSnoozed[id]) return;
            var patch = patchSnooze[id];
            if (nextSnoozed[id].running === patch.running && nextSnoozed[id].unread === patch.unread) return;
            nextSnoozed[id] = Object.assign({}, nextSnoozed[id], patch);
            changed = true;
          });
          return changed ? Object.assign({}, previous, { snoozed: nextSnoozed }) : previous;
        });
      }, [now, list, statuses, store.snoozed, dataReady]);

      useEffect(function () {
        if (!dataReady) return;
        var removeSettled = [];
        Object.keys(store.settled).forEach(function (id) {
          var entry = store.settled[id];
          var session = list && list.byId ? list.byId[id] : undefined;
          if (!session) return;
          var status = getStatus(id);
          var pending = !!(status && status.pendingInteraction);
          var running = !!((status && status.running) || session.running);
          var children = runningChildren(id);
          if (pending || running || children > 0 || (session.updatedAt || 0) > entry.updatedAt + 250) {
            removeSettled.push(id);
          }
        });
        if (removeSettled.length === 0) return;
        setStore(function (previous) {
          var nextSettled = Object.assign({}, previous.settled);
          var changed = false;
          removeSettled.forEach(function (id) {
            if (nextSettled[id]) {
              delete nextSettled[id];
              changed = true;
            }
          });
          return changed ? Object.assign({}, previous, { settled: nextSettled }) : previous;
        });
      }, [list, statuses, store.settled, dataReady]);

      var grouped = {
        pinned: [],
        active: [],
        working: [],
        snoozed: [],
        settled: [],
        archived: [],
      };
      filteredViews.forEach(function (view) {
        grouped[view.section].push(view);
      });
      grouped.pinned.sort(function (a, b) {
        var ai = pinnedOrder.has(a.id) ? pinnedOrder.get(a.id) : Number.MAX_SAFE_INTEGER;
        var bi = pinnedOrder.has(b.id) ? pinnedOrder.get(b.id) : Number.MAX_SAFE_INTEGER;
        return ai - bi || (b.session.updatedAt || 0) - (a.session.updatedAt || 0);
      });
      function compareActiveViews(a, b) {
        return a.attentionRank - b.attentionRank || (b.session.updatedAt || 0) - (a.session.updatedAt || 0);
      }
      grouped.active.sort(compareActiveViews);
      grouped.working.sort(function (a, b) {
        return (b.session.updatedAt || 0) - (a.session.updatedAt || 0);
      });
      grouped.snoozed.sort(function (a, b) {
        return a.snoozedUntil - b.snoozedUntil;
      });
      grouped.settled.sort(function (a, b) {
        return b.settledAt - a.settledAt;
      });
      grouped.archived.sort(function (a, b) {
        return (b.session.updatedAt || 0) - (a.session.updatedAt || 0);
      });

      var projectMap = new Map();
      filteredViews.forEach(function (view) {
        if (view.section !== 'active' && view.section !== 'working') return;
        var projectKey = view.workspace ? 'project:' + view.workspace.workspaceId : 'project:__ungrouped__';
        var group = projectMap.get(projectKey);
        if (!group) {
          group = {
            key: projectKey,
            workspaceId: view.workspace ? view.workspace.workspaceId : null,
            title: view.workspace ? view.workspaceTitle : t('ungrouped'),
            views: [],
          };
          projectMap.set(projectKey, group);
        }
        group.views.push(view);
      });
      var projectGroups = [];
      workspaceItems.forEach(function (workspace) {
        var group = projectMap.get('project:' + workspace.workspaceId);
        if (!group || group.views.length === 0) return;
        group.views.sort(compareActiveViews);
        projectGroups.push(group);
      });
      var ungroupedGroup = projectMap.get('project:__ungrouped__');
      if (ungroupedGroup && ungroupedGroup.views.length > 0) {
        ungroupedGroup.views.sort(compareActiveViews);
        projectGroups.push(ungroupedGroup);
      }

      var contentCount = filteredViews.filter(function (view) {
        return view.section !== 'archived' || store.showArchived;
      }).length;
      var attentionCount = grouped.active.filter(function (view) {
        return !view.blank && (view.pendingKind || view.completionUnread);
      }).length + grouped.working.length;

      var localSearchViews = [];
      if (normalizedQuery !== '') {
        var needle = normalizedQuery.toLocaleLowerCase();
        localSearchViews = filteredViews.filter(function (view) {
          if (view.archived && !store.showArchived) return false;
          if (view.blank) return false;
          var haystack = [
            view.title,
            view.session.displayTitle || '',
            view.session.cwd || '',
            view.workspaceTitle,
          ].join('\\n').toLocaleLowerCase();
          return haystack.indexOf(needle) !== -1;
        }).sort(function (a, b) {
          var at = a.title.toLocaleLowerCase();
          var bt = b.title.toLocaleLowerCase();
          var ar = at.indexOf(needle) === 0 ? 0 : at.indexOf(needle) !== -1 ? 1 : 2;
          var br = bt.indexOf(needle) === 0 ? 0 : bt.indexOf(needle) !== -1 ? 1 : 2;
          return ar - br || (b.session.updatedAt || 0) - (a.session.updatedAt || 0);
        });
      }
      var localSearchIds = new Set(localSearchViews.map(function (view) { return view.id; }));
      var remoteOnlyViews = [];
      if (normalizedQuery !== '') {
        var byIdViews = new Map(filteredViews.map(function (view) { return [view.id, view]; }));
        Object.keys(remoteHits).forEach(function (id) {
          if (localSearchIds.has(id)) return;
          var view = byIdViews.get(id);
          if (!view || view.blank) return;
          if (view.archived && !store.showArchived) return;
          remoteOnlyViews.push(view);
        });
      }
      var allSearchViews = localSearchViews.concat(remoteOnlyViews);
      var searchViews = allSearchViews.slice(0, searchDisplay);

      function toggleSection(key) {
        setStore(function (previous) {
          return Object.assign({}, previous, {
            collapsed: Object.assign({}, previous.collapsed, { [key]: !previous.collapsed[key] }),
          });
        });
      }

      function handleShowMoreSearch() {
        if (searchBusy !== 'idle' || normalizedQuery === '') return;
        if (searchDisplay < allSearchViews.length) {
          setSearchDisplay(function (count) { return count + 20; });
          return;
        }
        if (!remoteHasMore) return;
        if (searchMoreAbortRef.current) searchMoreAbortRef.current.abort();
        var controller = new AbortController();
        searchMoreAbortRef.current = controller;
        setSearchBusy('more');
        setSearchNote('');
        var seen = Object.keys(remoteHits);
        (async function () {
          try {
            var stream = searchSessions({
              query: normalizedQuery,
              archived: store.showArchived ? 'include' : 'exclude',
              expanded: true,
              seen: seen,
              continuation: true,
            }, controller.signal);
            for await (var frame of stream) {
              if (controller.signal.aborted) return;
              if (frame && frame.type === 'matches' && Array.isArray(frame.items)) {
                setRemoteHits(function (previous) {
                  var next = Object.assign({}, previous);
                  frame.items.forEach(function (item) {
                    if (item && typeof item.sessionId === 'string') next[item.sessionId] = item;
                  });
                  return next;
                });
              } else if (frame && frame.type === 'done') {
                var available = frame.available !== false;
                setRemoteHasMore(available && frame.hasMore === true);
                setSearchNote(!available
                  ? t('searchLocalOnly')
                  : frame.complete === false ? t('searchIncomplete') : '');
              }
            }
          } catch (error) {
            if (!controller.signal.aborted) setSearchNote(t('searchFailed'));
          } finally {
            if (!controller.signal.aborted) {
              setSearchBusy('idle');
              setSearchDisplay(function (count) { return count + 20; });
            }
            if (searchMoreAbortRef.current === controller) searchMoreAbortRef.current = null;
          }
        })();
      }

      function toggleWorkspaceFilter(workspaceId) {
        setStore(function (previous) {
          var allIds = workspaceItems.map(function (workspace) { return workspace.workspaceId; });
          var current = Array.isArray(previous.workspaces)
            ? previous.workspaces.filter(function (id) { return allIds.indexOf(id) !== -1; })
            : [];
          var index = current.indexOf(workspaceId);
          if (index === -1) current.push(workspaceId);
          else current.splice(index, 1);
          var next = current.length === 0 || current.length === allIds.length ? null : current;
          return Object.assign({}, previous, { workspaces: next });
        });
        setSettledLimit(SETTLED_PAGE);
      }

      function clearFilters() {
        setStore(function (previous) {
          return Object.assign({}, previous, { workspaces: null, showArchived: false });
        });
        setSettledLimit(SETTLED_PAGE);
      }

      function setShowArchived(checked) {
        setStore(function (previous) {
          return Object.assign({}, previous, { showArchived: checked });
        });
        setSettledLimit(SETTLED_PAGE);
      }

      function applySettle(view, undoState) {
        var at = Date.now();
        var session = view.session;
        setStore(function (previous) {
          var nextSnoozed = Object.assign({}, previous.snoozed);
          delete nextSnoozed[view.id];
          var nextSettled = Object.assign({}, previous.settled);
          nextSettled[view.id] = { at: at, updatedAt: session.updatedAt || 0 };
          return Object.assign({}, previous, { settled: nextSettled, snoozed: nextSnoozed });
        });
        setOpenMenu(null);
        showNotice(t('noticeSettled', { title: view.title }), 'success', function () {
          restoreLifecycle(view.id, undoState);
        });
      }

      function restoreLifecycle(id, snapshot) {
        setStore(function (previous) {
          var nextSettled = Object.assign({}, previous.settled);
          var nextSnoozed = Object.assign({}, previous.snoozed);
          if (snapshot.settled) nextSettled[id] = snapshot.settled;
          else delete nextSettled[id];
          if (snapshot.snoozed) nextSnoozed[id] = snapshot.snoozed;
          else delete nextSnoozed[id];
          return Object.assign({}, previous, { settled: nextSettled, snoozed: nextSnoozed });
        });
      }

      function handleSettle(view) {
        if (view.blank || view.archived || view.pinned) return;
        var before = {
          settled: store.settled[view.id] || null,
          snoozed: store.snoozed[view.id] || null,
        };
        applySettle(view, before);
      }

      function handleUnsettle(view) {
        var beforeSettled = store.settled[view.id] || null;
        setStore(function (previous) {
          var nextSettled = Object.assign({}, previous.settled);
          delete nextSettled[view.id];
          return Object.assign({}, previous, { settled: nextSettled });
        });
        setOpenMenu(null);
        showNotice(t('noticeUnsettled', { title: view.title }), 'success', function () {
          if (!beforeSettled) return;
          setStore(function (previous) {
            var nextSettled = Object.assign({}, previous.settled);
            nextSettled[view.id] = beforeSettled;
            return Object.assign({}, previous, { settled: nextSettled });
          });
        });
      }

      function handleSnooze(view, until) {
        if (view.blank || view.archived || view.pinned) return;
        var status = getStatus(view.id);
        var before = {
          settled: store.settled[view.id] || null,
          snoozed: store.snoozed[view.id] || null,
        };
        setStore(function (previous) {
          var nextSettled = Object.assign({}, previous.settled);
          delete nextSettled[view.id];
          var nextSnoozed = Object.assign({}, previous.snoozed);
          nextSnoozed[view.id] = {
            until: until,
            at: Date.now(),
            updatedAt: view.session.updatedAt || 0,
            unread: !!(status && status.completionUnread),
            running: view.running === true,
          };
          return Object.assign({}, previous, { settled: nextSettled, snoozed: nextSnoozed });
        });
        setOpenMenu(null);
        showNotice(t('noticeSnoozed', { title: view.title, when: formatDateTime(until, localeTag) }), 'success', function () {
          restoreLifecycle(view.id, before);
        });
      }

      function handleWake(view) {
        var before = store.snoozed[view.id] || null;
        setStore(function (previous) {
          var nextSnoozed = Object.assign({}, previous.snoozed);
          delete nextSnoozed[view.id];
          return Object.assign({}, previous, { snoozed: nextSnoozed });
        });
        setOpenMenu(null);
        showNotice(t('noticeWoken', { title: view.title }), 'success', function () {
          if (!before) return;
          setStore(function (previous) {
            var nextSnoozed = Object.assign({}, previous.snoozed);
            nextSnoozed[view.id] = before;
            return Object.assign({}, previous, { snoozed: nextSnoozed });
          });
        });
      }

      function readableError(error) {
        var rpc = error && error.rpcError;
        if (rpc && rpc.code === 'workspace/session-active') return t('errorSessionActive');
        if (rpc && typeof rpc.message === 'string' && rpc.message.trim() !== '') return rpc.message;
        return messageOf(error);
      }

      function reportFailure(view, error, prefixKey) {
        var message = readableError(error);
        var prefix = t(prefixKey || 'noticeActionFailed', { message: '' }).replace(/[：:]\s*$/, '');
        var separator = localeTag.indexOf('zh') === 0 ? '：' : ': ';
        showNotice(message ? prefix + separator + message : prefix, 'error', null);
      }

      function runHostAction(view, action, successKey, undoAction, failureKey, tone) {
        if (busyId !== null) return;
        setBusyId(view.id);
        Promise.resolve()
          .then(action)
          .then(function () {
            showNotice(t(successKey, { title: view.title }), tone || 'success', undoAction ? function () {
              if (busyId !== null) return;
              setBusyId(view.id);
              Promise.resolve().then(undoAction).catch(function (error) {
                reportFailure(view, error, 'noticeActionFailed');
              }).finally(function () {
                setBusyId(function (current) { return current === view.id ? null : current; });
              });
            } : null);
          })
          .catch(function (error) {
            reportFailure(view, error, failureKey || 'noticeActionFailed');
          })
          .finally(function () {
            setBusyId(function (current) { return current === view.id ? null : current; });
          });
        setOpenMenu(null);
      }

      function handlePin(view) {
        if (view.blank || view.archived) return;
        if (view.pinned) {
          runHostAction(view, function () { return unpinSession(view.id); }, 'noticeUnpinned', function () {
            return pinSession(view.id);
          }, 'noticeActionFailed');
        } else {
          runHostAction(view, function () { return pinSession(view.id); }, 'noticePinned', function () {
            return unpinSession(view.id);
          }, 'noticeActionFailed');
        }
      }

      function handleArchive(view) {
        if (view.blank) return;
        if (view.running && !view.archived) {
          showNotice(t('errorSessionActive'), 'error', null);
          return;
        }
        if (view.archived) {
          runHostAction(view, function () { return unarchiveSession(view.id); }, 'noticeUnarchived', function () {
            return archiveSession(view.id);
          }, 'noticeActionFailed');
        } else {
          runHostAction(view, function () { return archiveSession(view.id); }, 'noticeArchived', function () {
            return unarchiveSession(view.id);
          }, 'noticeArchiveFailed');
        }
      }

      function openView(view) {
        if (view.archived) {
          showNotice(t('noticeArchivedOpen'), 'info', null);
          return;
        }
        openSession(view.id);
      }

      function handleAddWorkspace() {
        if (addBusy) return;
        setAddBusy(true);
        var createdWorkspace = null;
        Promise.resolve()
          .then(function () { return pickDirectory(); })
          .then(function (path) {
            if (!path) return undefined;
            return Promise.resolve(createWorkspace({ path: path })).then(function (created) {
              createdWorkspace = created;
              return openWorkspace(created.workspaceId).then(function () { return created; });
            });
          })
          .then(function (created) {
            if (created) setFilterOpen(false);
          })
          .catch(function (error) {
            var key = createdWorkspace ? 'noticeWorkspaceOpenFailed' : 'noticeAddWorkspaceFailed';
            var prefix = t(key, { message: '' }).replace(/[：:]\s*$/, '');
            var message = readableError(error);
            var separator = localeTag.indexOf('zh') === 0 ? '：' : ': ';
            showNotice(message ? prefix + separator + message : prefix, 'error', null);
          })
          .finally(function () { setAddBusy(false); });
      }

      function actionPanelId(view) {
        return 'pi-menu-' + String(view.id).replace(/[^A-Za-z0-9_-]/g, '_');
      }

      function closeMenu() {
        setOpenMenu(null);
        setMenuMode('main');
        setMenuLayout(null);
      }

      useEffect(function () {
        if (openMenu === null) return undefined;
        function onMenuOutsidePointerDown(event) {
          var target = event.target;
          if (target && typeof target.closest === 'function'
            && (target.closest('.pi-menu') || target.closest('[data-pi-menu-trigger="true"]'))) {
            return;
          }
          closeMenu();
        }
        function onMenuEscape(event) {
          if (event.key !== 'Escape') return;
          event.stopPropagation();
          closeMenu();
        }
        document.addEventListener('pointerdown', onMenuOutsidePointerDown, true);
        document.addEventListener('keydown', onMenuEscape, true);
        return function () {
          document.removeEventListener('pointerdown', onMenuOutsidePointerDown, true);
          document.removeEventListener('keydown', onMenuEscape, true);
        };
      }, [openMenu]);

      function menuRoomFor(view) {
        var hasSnoozeSubmenu = !view.archived && !view.pinned && !view.pendingKind && view.section !== 'snoozed';
        if (hasSnoozeSubmenu) return 196;
        if (view.section === 'snoozed') return 112;
        if (view.pinned) return 92;
        if (view.archived) return 48;
        return 112;
      }

      function measureMenuLayout(trigger, wanted) {
        var rootEl = rootRef.current;
        var card = trigger && typeof trigger.closest === 'function' ? trigger.closest('.pi-card') : null;
        if (!rootEl || !card) return null;
        var rootRect = rootEl.getBoundingClientRect();
        var cardRect = card.getBoundingClientRect();
        var gap = 4;
        var spaceBelow = rootRect.bottom - cardRect.bottom - gap;
        var spaceAbove = cardRect.top - rootRect.top - gap;
        var placement = spaceBelow >= wanted || spaceBelow >= spaceAbove ? 'down' : 'up';
        var room = placement === 'up' ? spaceAbove : spaceBelow;
        var menuWidth = 192;
        var left = cardRect.right - rootRect.left - menuWidth - 4;
        left = Math.max(4, Math.min(left, Math.max(4, rootRect.width - menuWidth - 4)));
        var layout = {
          placement: placement,
          left: Math.round(left),
          maxHeight: Math.max(96, Math.min(420, Math.floor(room))),
        };
        if (placement === 'up') layout.bottom = Math.round(rootRect.bottom - cardRect.top + gap);
        else layout.top = Math.round(cardRect.bottom - rootRect.top + gap);
        return layout;
      }

      function toggleRowMenu(view, event) {
        if (openMenu === view.id) {
          closeMenu();
          return;
        }
        setMenuLayout(measureMenuLayout(event && event.currentTarget, menuRoomFor(view)));
        setMenuMode('main');
        setOpenMenu(view.id);
      }

      function menuItem(label, hint, iconName, onClick, options) {
        var settings = options || {};
        return h(
          'button',
          {
            key: settings.key || label,
            type: 'button',
            role: 'menuitem',
            className: 'pi-menu-item',
            'data-tone': settings.tone,
            disabled: !!settings.disabled || busyId !== null || addBusy,
            onClick: onClick,
          },
          iconName ? h('span', { className: 'pi-menu-icon', 'aria-hidden': 'true' }, Icon(iconName, 15)) : null,
          h(
            'span',
            { className: 'pi-menu-copy' },
            h('span', { className: 'pi-menu-label' }, label),
            hint ? h('span', { className: 'pi-menu-hint' }, hint) : null,
          ),
          settings.arrow ? h('span', { className: 'pi-menu-arrow', 'aria-hidden': 'true' }, Icon('chevronRight', 13)) : null,
        );
      }

      function renderMenu(view, options) {
        if (view.blank) return null;
        var menuOptions = options || {};
        var items = [];
        var placement = menuOptions.placement || (view.section === 'settled' || view.section === 'snoozed' || view.section === 'archived'
          ? 'up'
          : 'down');
        if (menuMode === 'snooze' && !view.pinned && !view.archived && view.section !== 'snoozed') {
          items.push(h('div', { key: 'snooze-heading', className: 'pi-menu-heading' }, t('snoozeHeading')));
          items.push(menuItem(t('snoozeOneHour'), null, 'clock', function () { handleSnooze(view, Date.now() + HOUR); }, { key: 'snooze-1h' }));
          items.push(menuItem(t('snoozeFourHours'), null, 'clock', function () { handleSnooze(view, Date.now() + 4 * HOUR); }, { key: 'snooze-4h' }));
          items.push(menuItem(t('snoozeTomorrow'), null, 'clock', function () { handleSnooze(view, tomorrowAtNine(Date.now())); }, { key: 'snooze-tomorrow' }));
          items.push(menuItem(t('snoozeWeek'), null, 'clock', function () { handleSnooze(view, Date.now() + 7 * DAY); }, { key: 'snooze-week' }));
          items.push(h('div', { key: 'snooze-sep', className: 'pi-menu-sep' }));
          items.push(menuItem(t('back'), null, 'chevronLeft', function () { setMenuMode('main'); }, { key: 'snooze-back' }));
          return h(
            'div',
            {
              id: actionPanelId(view),
              className: 'pi-menu',
              role: 'menu',
              'aria-label': t('more'),
              'data-placement': placement,
              style: menuOptions.style,
              onKeyDown: function (event) {
                if (event.key === 'Escape') {
                  event.stopPropagation();
                  closeMenu();
                }
              },
            },
            items,
          );
        }
        if (view.archived) {
          items.push(menuItem(t('unarchive'), null, 'unarchive', function () { handleArchive(view); }));
        } else if (view.pinned) {
          items.push(menuItem(t('unpin'), null, 'pin', function () { handlePin(view); }));
          if (!view.running) items.push(menuItem(t('archive'), null, 'archive', function () { handleArchive(view); }, { tone: 'danger' }));
        } else if (view.section === 'snoozed') {
          items.push(menuItem(t('wake'), null, 'clock', function () { handleWake(view); }));
          items.push(menuItem(t('pin'), null, 'pin', function () { handlePin(view); }));
          if (!view.running) items.push(menuItem(t('archive'), null, 'archive', function () { handleArchive(view); }, { tone: 'danger' }));
        } else {
          items.push(menuItem(t('pin'), null, 'pin', function () { handlePin(view); }));
          if (view.section === 'settled') {
            items.push(menuItem(t('unsettle'), null, 'refresh', function () { handleUnsettle(view); }));
            if (!view.pendingKind) {
              items.push(menuItem(t('snooze'), null, 'clock', function () { setMenuMode('snooze'); }, { key: 'open-snooze', arrow: true }));
            }
          } else {
            if (!view.running && !view.pendingKind) {
              items.push(menuItem(t('settle'), t('settleHint'), 'check', function () { handleSettle(view); }));
            }
            if (!view.pendingKind) {
              items.push(menuItem(t('snooze'), null, 'clock', function () { setMenuMode('snooze'); }, { key: 'open-snooze', arrow: true }));
            }
          }
          if (!view.running) {
            items.push(h('div', { key: 'archive-sep', className: 'pi-menu-sep' }));
            items.push(menuItem(t('archive'), null, 'archive', function () { handleArchive(view); }, { tone: 'danger' }));
          }
        }
        return h(
          'div',
          {
            id: actionPanelId(view),
            className: 'pi-menu',
            role: 'menu',
            'aria-label': t('more'),
            'data-placement': placement,
            style: menuOptions.style,
            onKeyDown: function (event) {
              if (event.key === 'Escape') {
                event.stopPropagation();
                closeMenu();
              }
            },
          },
          items,
        );
      }

      function statusBadge(view) {
        var label = null;
        if (view.pendingKind === 'approval') label = t('statusApproval');
        else if (view.pendingKind === 'plan-review') label = t('statusPlanReview');
        else if (view.pendingKind === 'question') label = t('statusQuestion');
        else if (view.completionFailed && view.completionUnread && view.section !== 'snoozed') label = t('statusFailed');
        else if (view.completionUnread && !view.settled && view.section !== 'snoozed') label = t('statusUnread');
        else if (view.running && view.section !== 'snoozed') label = t('statusWorking');
        else if (view.archived) label = t('statusArchived');
        if (!label) return null;
        return h('span', { className: 'pi-status' },
          h('span', { className: 'pi-status-dot', 'aria-hidden': 'true' }),
          label,
        );
      }

      function renderRow(view, kind) {
        var menuOpen = openMenu === view.id;
        var title = h(
          'span',
          { className: 'pi-title', title: view.title },
          view.title,
        );
        var moreLabel = t('more');
        var mainContent;
        if (kind === 'slim') {
          var when = view.section === 'snoozed'
            ? formatDistance(view.snoozedUntil, now, localeTag)
            : formatDistance(view.session.updatedAt || Date.now(), now, localeTag);
          mainContent = h(
            'button',
            {
              type: 'button',
              className: 'pi-main',
              'aria-current': view.selected ? 'page' : undefined,
              title: view.archived ? t('noticeArchivedOpen') : view.title,
              onClick: function () { openView(view); },
            },
            view.pinned ? h('span', { className: 'pi-pinmark', 'aria-hidden': 'true' }, Icon('pin', 11)) : null,
            title,
            h('span', { className: 'pi-time' }, when),
          );
        } else {
          mainContent = h(
            'button',
            {
              type: 'button',
              className: 'pi-main',
              'aria-current': view.selected ? 'page' : undefined,
              title: view.archived ? t('noticeArchivedOpen') : view.title,
              onClick: function () { openView(view); },
            },
            h(
              'span',
              { className: 'pi-title-row' },
              view.pinned ? h('span', { className: 'pi-pinmark', 'aria-hidden': 'true' }, Icon('pin', 12)) : null,
              title,
            ),
            h(
              'span',
              { className: 'pi-meta' },
              statusBadge(view),
              h('span', { className: 'pi-ws' }, view.workspaceTitle),
              h('span', { className: 'pi-time' }, formatDistance(view.session.updatedAt || Date.now(), now, localeTag)),
            ),
          );
        }
        var quickButton = null;
        if (kind === 'card' && !view.blank && !view.archived && !view.pinned
          && view.section !== 'settled' && view.section !== 'snoozed'
          && !view.running && !view.pendingKind) {
          quickButton = h(
            'button',
            {
              type: 'button',
              className: 'pi-quick',
              'aria-label': t('quickSettle') + ': ' + view.title,
              title: t('quickSettle'),
              disabled: busyId !== null || addBusy,
              onClick: function () { handleSettle(view); },
            },
            Icon('check', 15),
          );
        }

        var row = h(
          'div',
          {
            className: 'pi-card',
            'data-kind': kind,
            'data-tone': view.tone,
            'data-selected': view.selected ? 'true' : undefined,
            'data-unread': view.unreadBold ? 'true' : undefined,
            'data-archived': view.archived ? 'true' : undefined,
            'data-quick': quickButton ? 'true' : undefined,
          },
            view.archived || view.section === 'snoozed' || kind !== 'slim'
            ? h('span', { className: 'pi-cardrail', 'aria-hidden': 'true' })
            : null,
          h('div', { className: 'pi-cardrow' }, mainContent, quickButton,
            view.blank ? null : h(
              'button',
              {
                type: 'button',
                className: 'pi-more',
                'data-pi-menu-trigger': 'true',
                'aria-label': moreLabel + ': ' + view.title,
                'aria-expanded': menuOpen,
                'aria-controls': menuOpen ? actionPanelId(view) : undefined,
                'aria-haspopup': 'menu',
                title: moreLabel,
                onClick: function (event) {
                  toggleRowMenu(view, event);
                },
              },
              Icon('more', 16),
            ),
          ),
        );
        return row;
      }

      function renderProjectGroup(group) {
        var isCollapsed = store.collapsed[group.key] === true;
        var tone = 'idle';
        var rank = { idle: 0, working: 1, unread: 2, error: 3, waiting: 4 };
        group.views.forEach(function (view) {
          var candidate = view.pendingKind ? 'waiting'
            : view.completionFailed ? 'error'
              : (view.completionUnread && !view.settled) ? 'unread'
                : view.running ? 'working'
                  : 'idle';
          if (rank[candidate] > rank[tone]) tone = candidate;
        });
        var toggleLabel = t(isCollapsed ? 'expandProject' : 'collapseProject', { project: group.title });
        return h(
          'section',
          { key: group.key, className: 'pi-project' },
          h(
            'div',
            { className: 'pi-project-head' },
            h(
              'button',
              {
                type: 'button',
                className: 'pi-project-toggle',
                'aria-expanded': !isCollapsed,
                'aria-label': toggleLabel,
                title: group.workspace && group.workspace.path ? group.workspace.path : group.title,
                onClick: function () { toggleSection(group.key); },
              },
              h('span', { className: 'pi-sec-chevron', 'aria-hidden': 'true' }, Icon(isCollapsed ? 'chevronRight' : 'chevronDown', 13)),
              h('span', { className: 'pi-folder-icon', 'aria-hidden': 'true' }, Icon(isCollapsed ? 'folder' : 'folderOpen', 15)),
              h('span', { className: 'pi-project-name' }, group.title),
              isCollapsed && tone !== 'idle'
                ? h('span', { className: 'pi-project-dot', 'data-tone': tone, 'aria-hidden': 'true' })
                : null,
              h('span', { className: 'pi-project-count' }, String(group.views.length)),
            ),
            group.workspaceId
              ? h(
                'button',
                {
                  type: 'button',
                  className: 'pi-project-add',
                  'aria-label': t('newSessionInProject', { project: group.title }),
                  title: t('newSessionInProject', { project: group.title }),
                  onClick: function () { startSession(group.workspaceId); },
                },
                Icon('plus', 14),
              )
              : null,
          ),
          !isCollapsed
            ? h(
              'div',
              { className: 'pi-project-rows' },
              group.views.map(function (view) { return h(React.Fragment, { key: view.id }, renderRow(view, 'card')); }),
            )
            : null,
        );
      }

      function renderSection(key, label, views, kind, options) {
        if (views.length === 0) return null;
        var settings = options || {};
        var isCollapsed = store.collapsed[key] === true;
        var visible = isCollapsed ? [] : (settings.limit ? views.slice(0, settings.limit) : views);
        var children = [
          h(
            'button',
            {
              key: 'header',
              type: 'button',
              className: 'pi-sec-head',
              'aria-expanded': !isCollapsed,
              onClick: function () { toggleSection(key); },
            },
            h('span', { className: 'pi-sec-chevron', 'aria-hidden': 'true' }, Icon(isCollapsed ? 'chevronRight' : 'chevronDown', 13)),
            h('span', { className: 'pi-sec-title' }, label),
            h('span', { className: 'pi-sec-count' }, String(views.length)),
          ),
        ];
        if (!isCollapsed) {
          children.push(h(
            'div',
            { key: 'rows', className: 'pi-rows' },
            visible.map(function (view) { return h(React.Fragment, { key: view.id }, renderRow(view, kind)); }),
          ));
          if (settings.limit && views.length > settings.limit) {
            children.push(h(
              'button',
              {
                key: 'more',
                type: 'button',
                className: 'pi-showmore',
                onClick: function () { setSettledLimit(function (limit) { return limit + SETTLED_PAGE; }); },
              },
              t('showMore', { count: Math.min(SETTLED_PAGE, views.length - settings.limit) }),
            ));
          }
        }
        return h('section', { key: key, className: 'pi-section' }, children);
      }

      function renderSearchNote() {
        if (searchBusy !== 'idle') {
          return h('div', { className: 'pi-searchnote' }, t('searching'));
        }
        if (searchNote) {
          return h('div', { className: 'pi-searchnote' }, searchNote);
        }
        return null;
      }

      function renderSearchResult(view) {
        var remote = remoteHits[view.id];
        var snippet = remote && typeof remote.snippet === 'string' && remote.snippet !== ''
          ? remote.snippet
          : '';
        return h(
          'div',
          { key: view.id, className: 'pi-result', 'data-archived': view.archived ? 'true' : undefined },
          h(
            'button',
            {
              type: 'button',
              className: 'pi-result-main',
              onClick: function () { openView(view); },
            },
            h(
              'span',
              { className: 'pi-result-title' },
              h('span', null, view.title),
              h('span', { className: 'pi-time' }, formatDistance(view.session.updatedAt || Date.now(), now, localeTag)),
            ),
            h(
              'span',
              { className: 'pi-result-meta' },
              statusBadge(view),
              h('span', { className: 'pi-ws' }, view.workspaceTitle),
            ),
            snippet ? h('span', { className: 'pi-snippet' }, highlightText(snippet, remote.highlights)) : null,
          ),
          view.archived ? h(
            'div',
            { className: 'pi-result-meta' },
            h('span', { className: 'pi-ws' }, t('statusArchived')),
            h('button', {
              type: 'button',
              className: 'pi-restore',
              disabled: busyId !== null || addBusy,
              onClick: function () { handleArchive(view); },
            }, t('unarchive')),
          ) : null,
        );
      }

      function renderSnoozedShelf() {
        var views = grouped.snoozed;
        if (views.length === 0) return null;
        var isCollapsed = store.collapsed.snoozed === true;
        var children = [];
        children.push(h(
          'button',
          {
            key: 'head',
            type: 'button',
            className: 'pi-sec-head pi-shelf-head',
            'aria-expanded': !isCollapsed,
            onClick: function () { toggleSection('snoozed'); },
          },
          h('span', { className: 'pi-sec-chevron', 'aria-hidden': 'true' }, Icon(isCollapsed ? 'chevronRight' : 'chevronDown', 13)),
          h('span', { className: 'pi-sec-title' }, t('sectionSnoozed')),
          h('span', { className: 'pi-sec-count' }, String(views.length)),
        ));
        if (!isCollapsed) {
          var rows = views.map(function (view) {
            return h(React.Fragment, { key: view.id }, renderRow(view, 'slim'));
          });
          children.push(h('div', {
            key: 'rows',
            className: 'pi-shelf-rows',
          }, rows));
        }
        return h('div', { className: 'pi-bottom', 'data-shelf': 'snoozed' }, children);
      }

      function renderSettledShelf() {
        var views = grouped.settled;
        if (views.length === 0) return null;
        var isCollapsed = store.collapsed.settled === true;
        var visible = isCollapsed ? [] : views.slice(0, settledLimit);
        var children = [];
        children.push(h(
          'button',
          {
            key: 'head',
            type: 'button',
            className: 'pi-sec-head pi-shelf-head',
            'aria-expanded': !isCollapsed,
            onClick: function () { toggleSection('settled'); },
          },
          h('span', { className: 'pi-sec-chevron', 'aria-hidden': 'true' }, Icon(isCollapsed ? 'chevronRight' : 'chevronDown', 13)),
          h('span', { className: 'pi-sec-title' }, t('sectionSettled')),
          h('span', { className: 'pi-sec-count' }, String(views.length)),
        ));
        if (!isCollapsed) {
          var rows = visible.map(function (view) {
            return h(React.Fragment, { key: view.id }, renderRow(view, 'slim'));
          });
          if (views.length > settledLimit) {
            rows.push(h(
              'button',
              {
                key: 'more',
                type: 'button',
                className: 'pi-showmore',
                onClick: function () { setSettledLimit(function (limit) { return limit + SETTLED_PAGE; }); },
              },
              t('showMore', { count: Math.min(SETTLED_PAGE, views.length - settledLimit) }),
            ));
          }
          children.push(h('div', {
            key: 'rows',
            className: 'pi-shelf-rows',
          }, rows));
        }
        return h('div', { className: 'pi-bottom', 'data-shelf': 'settled' }, children);
      }

      function renderRail() {
        return h(
          'div',
          { className: 'pi-root pi-rail' },
          h('style', null, CSS),
          h(
            'button',
            {
              type: 'button',
              className: 'pi-railbtn',
              'aria-label': t('expand'),
              title: t('expand'),
              onClick: expandSidebar,
            },
            Icon('inbox', 19),
            attentionCount > 0 ? h('span', { className: 'pi-railcount', 'aria-hidden': 'true' }, String(Math.min(99, attentionCount))) : null,
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'pi-railbtn',
              'aria-label': t('addWorkspace'),
              title: t('addWorkspace'),
              disabled: addBusy,
              onClick: handleAddWorkspace,
            },
            Icon('plus', 18),
          ),
        );
      }

      if (!wide) return renderRail();

      var filterPanel = null;
      if (filterOpen) {
        filterPanel = h(
          'div',
          { className: 'pi-filter-panel', role: 'group', 'aria-label': t('filter') },
          h('div', { className: 'pi-filter-hint' }, t('filterHint')),
          h(
            'button',
            {
              type: 'button',
              className: 'pi-filter-all',
              'aria-pressed': filterSet === null,
              onClick: function () {
                setStore(function (previous) { return Object.assign({}, previous, { workspaces: null }); });
                setSettledLimit(SETTLED_PAGE);
              },
            },
            h('span', { className: 'pi-check', 'data-checked': filterSet === null ? 'true' : undefined, 'aria-hidden': 'true' }, filterSet === null ? Icon('check', 11) : null),
            h('span', { className: 'pi-filter-name' }, t('allWorkspaces')),
          ),
          workspaceItems.map(function (workspace) {
            var checked = filterSet !== null && filterSet.has(workspace.workspaceId);
            var title = workspace.title || basename(workspace.path) || t('untitled');
            return h(
              'div',
              { key: workspace.workspaceId, className: 'pi-filter-row' },
              h(
                'button',
                {
                  type: 'button',
                  className: 'pi-filter-item',
                  role: 'checkbox',
                  'aria-checked': checked,
                  title: workspace.path || title,
                  onClick: function () { toggleWorkspaceFilter(workspace.workspaceId); },
                },
                h('span', { className: 'pi-check', 'data-checked': checked ? 'true' : undefined, 'aria-hidden': 'true' }, checked ? Icon('check', 11) : null),
                h('span', { className: 'pi-filter-name' }, title),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'pi-filter-edit',
                  'aria-label': t('editWorkspace') + ': ' + title,
                  title: t('editWorkspace'),
                  onClick: function () { setFilterOpen(false); editWorkspace(workspace.workspaceId); },
                },
                Icon('edit', 13),
              ),
            );
          }),
          h('div', { className: 'pi-filter-divider' }),
          h(
            'button',
            {
              type: 'button',
              className: 'pi-filter-item',
              role: 'checkbox',
              'aria-checked': store.showArchived,
              onClick: function () { setShowArchived(!store.showArchived); },
            },
            h('span', { className: 'pi-check', 'data-checked': store.showArchived ? 'true' : undefined, 'aria-hidden': 'true' }, store.showArchived ? Icon('check', 11) : null),
            h('span', { className: 'pi-filter-name' }, t('showArchived')),
          ),
        );
      }

      var scrollChildren = [];
      if (!dataReady) {
        scrollChildren.push(h('div', { key: 'loading', className: 'pi-empty' },
          h('span', { className: 'pi-empty-icon' }, Icon('inbox', 18)),
          h('span', null, t('loading')),
        ));
      } else if (normalizedQuery !== '') {
        var searchCount = searchViews.length < allSearchViews.length
          ? searchViews.length + ' / ' + allSearchViews.length
          : String(searchViews.length);
        var searchHeader = h('div', { key: 'search-head', className: 'pi-section' },
          h('div', { className: 'pi-sec-head', style: { cursor: 'default' } },
            h('span', { className: 'pi-sec-title' }, t('searchResults')),
            h('span', { className: 'pi-sec-count' }, searchCount),
          ),
          renderSearchNote(),
        );
        scrollChildren.push(searchHeader);
        if (searchViews.length > 0) {
          scrollChildren.push(h('div', { key: 'results', className: 'pi-rows' }, searchViews.map(renderSearchResult)));
          if (searchDisplay < allSearchViews.length || remoteHasMore) {
            scrollChildren.push(h('button', {
              key: 'search-more',
              type: 'button',
              className: 'pi-showmore',
              disabled: searchBusy !== 'idle',
              onClick: handleShowMoreSearch,
            }, searchBusy !== 'idle' ? t('searching') : t('showSearchMore')));
          }
        } else if (searchBusy === 'idle') {
          scrollChildren.push(h('div', { key: 'search-empty', className: 'pi-empty' },
            h('span', { className: 'pi-empty-icon' }, Icon('search', 17)),
            h('span', null, t('searchEmpty')),
            hasFilter ? h('button', { type: 'button', className: 'pi-textbtn', onClick: clearFilters }, t('clearFilter')) : null,
          ));
        }
      } else {
        scrollChildren.push(renderSection('pinned', t('sectionPinned'), grouped.pinned, 'card', {}));
        if (projectGroups.length > 0) {
          scrollChildren.push(h(
            'div',
            { key: 'projects', className: 'pi-projects' },
            projectGroups.map(renderProjectGroup),
          ));
        }
        if (store.showArchived) {
          scrollChildren.push(renderSection('archived', t('sectionArchived'), grouped.archived, 'slim', {}));
        }
        var projectSessionCount = projectGroups.reduce(function (count, group) { return count + group.views.length; }, 0);
        var visibleSections = grouped.pinned.length + projectSessionCount
          + grouped.snoozed.length + grouped.settled.length
          + (store.showArchived ? grouped.archived.length : 0);
        if (visibleSections === 0) {
          scrollChildren.push(h('div', { key: 'empty', className: 'pi-empty' },
            h('span', { className: 'pi-empty-icon' }, Icon('inbox', 18)),
            h('span', null, hasFilter ? t('emptyFiltered') : t('empty')),
            hasFilter ? h('button', { type: 'button', className: 'pi-textbtn', onClick: clearFilters }, t('clearFilter')) : null,
          ));
        }
      }

      var snoozedShelf = dataReady && normalizedQuery === '' ? renderSnoozedShelf() : null;
      var settledShelf = dataReady && normalizedQuery === '' ? renderSettledShelf() : null;
      if (snoozedShelf || settledShelf) {
        scrollChildren.push(h(
          'div',
          { key: 'scroll-tail', className: 'pi-scroll-tail' },
          snoozedShelf ? h(React.Fragment, { key: 'snoozed-shelf' }, snoozedShelf) : null,
          settledShelf ? h(React.Fragment, { key: 'settled-shelf' }, settledShelf) : null,
        ));
      }
      var noticeElement = notice ? h(
        'div',
        { key: 'notice', className: 'pi-notice', 'data-tone': notice.tone, role: notice.tone === 'error' ? 'alert' : 'status' },
        h('span', { className: 'pi-notice-text' }, notice.text),
        notice.undo ? h('button', {
          type: 'button',
          className: 'pi-textbtn',
          disabled: busyId !== null,
          onClick: function () {
            var undo = notice.undo;
            clearNotice();
            Promise.resolve().then(undo).catch(function (error) {
              showNotice(t('noticeActionFailed', { message: messageOf(error) }), 'error', null);
            });
          },
        }, t('undo')) : null,
      ) : null;
      var openMenuView = null;
      if (openMenu !== null) {
        for (var menuIndex = 0; menuIndex < filteredViews.length; menuIndex++) {
          if (filteredViews[menuIndex].id === openMenu) {
            openMenuView = filteredViews[menuIndex];
            break;
          }
        }
      }
      var menuOverlay = openMenuView && menuLayout
        ? renderMenu(openMenuView, {
          placement: menuLayout.placement,
          style: {
            left: menuLayout.left + 'px',
            right: 'auto',
            top: menuLayout.top !== undefined ? menuLayout.top + 'px' : 'auto',
            bottom: menuLayout.bottom !== undefined ? menuLayout.bottom + 'px' : 'auto',
            maxHeight: menuLayout.maxHeight + 'px',
          },
        })
        : null;

      return h(
        'div',
        {
          className: 'pi-root',
          ref: rootRef,
          style: viewportHeight !== null
            ? { height: viewportHeight + 'px', maxHeight: viewportHeight + 'px' }
            : undefined,
          'data-plugin': 'dsh-project-inbox',
          'aria-busy': busyId !== null || addBusy || undefined,
        },
        h('style', null, CSS),
        h(
          'div',
          { className: 'pi-head' },
          h('div', { className: 'pi-heading' },
            h('span', { className: 'pi-heading-text' }, t('title')),
            h('span', { className: 'pi-count', title: t('title') }, dataReady ? String(contentCount) : '…'),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'pi-iconbtn',
              'data-active': hasFilter ? 'true' : undefined,
              'aria-label': t('filter'),
              'aria-expanded': filterOpen,
              title: t('filter'),
              onClick: function () { setFilterOpen(function (open) { return !open; }); },
            },
            Icon('sliders', 16),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'pi-iconbtn',
              'aria-label': t('addWorkspace'),
              title: t('addWorkspace'),
              disabled: addBusy,
              onClick: handleAddWorkspace,
            },
            Icon('plus', 17),
          ),
        ),
        h(
          'div',
          { className: 'pi-search' },
          Icon('search', 14),
          h('input', {
            type: 'text',
            value: query,
            'aria-label': t('searchLabel'),
            placeholder: t('searchPlaceholder'),
            spellCheck: false,
            autoComplete: 'off',
            maxLength: 500,
            onChange: function (event) {
              setQuery(sanitizeQueryValue(event.target.value));
            },
          }),
          query !== '' ? h('button', {
            type: 'button',
            className: 'pi-search-clear',
            'aria-label': t('clearSearch'),
            title: t('clearSearch'),
            onClick: function (event) {
              event.preventDefault();
              setQuery('');
            },
          }, Icon('close', 13)) : null,
        ),
        filterPanel,
        h('div', {
          className: 'pi-scroll',
          ref: function (node) {
            scrollRef.current = node;
            if (typeof bindScrollerRef === 'function') return bindScrollerRef(node);
            return undefined;
          },
          'data-pi-scroll': 'true',
          onScroll: function () {
            if (openMenu !== null) closeMenu();
          },
        }, h('div', { className: 'pi-scroll-inner' }, scrollChildren)),
        noticeElement,
        menuOverlay,
      );
    }

    var plugin = {
      name: 'project-inbox',
      inject: ['slots', 'locale', 'uiWorkspace', 'workspaces', 'sessions'],
      apply: function (ctx) {
        ctx.effect(function () {
          return ctx.locale.register(NS, STRINGS);
        }, 'project-inbox: dictionaries');

        var injected = function () {
          return {
            openSession: function (sessionId) { ctx.uiWorkspace.openSession(sessionId); },
            archiveSession: function (sessionId) { return ctx.uiWorkspace.archiveSession(sessionId); },
            unarchiveSession: function (sessionId) { return ctx.uiWorkspace.unarchiveSession(sessionId); },
            pinSession: function (sessionId) { return ctx.uiWorkspace.pinSession(sessionId); },
            unpinSession: function (sessionId) { return ctx.uiWorkspace.unpinSession(sessionId); },
            pickDirectory: function () { return ctx.uiWorkspace.pickDirectory(); },
            openWorkspace: function (workspaceId) { return ctx.uiWorkspace.openWorkspace(workspaceId); },
            startSession: function (workspaceId) { ctx.uiWorkspace.startSession(workspaceId); },
            editWorkspace: function (workspaceId) { ctx.uiWorkspace.editProject(workspaceId); },
            createWorkspace: function (input) { return ctx.workspaces.create(input); },
            searchSessions: function (request, signal) { return ctx.sessions.searchStream(request, signal); },
          };
        };

        ctx.slots.inject('sidebar.workspaces', function () {
          return ctx.slots.register({
            name: 'sidebar.workspaces',
            priority: -1,
            locale: NS,
            inject: injected,
          }, ProjectInboxSidebar);
        });
      },
    };

    Object.defineProperty(plugin, '__test', {
      enumerable: false,
      value: {
        STRINGS: STRINGS,
        DEFAULT_COLLAPSED: DEFAULT_COLLAPSED,
        emptyStore: emptyStore,
        normalizeStore: normalizeStore,
        classifySection: classifySection,
        deriveViewState: deriveViewState,
        tomorrowAtNine: tomorrowAtNine,
        getCurrentSessionId: getCurrentSessionId,
        highlightText: highlightText,
        sanitizeQueryValue: sanitizeQueryValue,
      },
    });
    return plugin;
  },
});
