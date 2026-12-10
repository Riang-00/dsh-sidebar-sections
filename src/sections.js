// This module is inserted into the native workspace factory by scripts/build.mjs.
// SessionNodeItem, SessionTree, deriveFlat, and all action/slot props are native.
function ReactSections(props) {
 return react.createElement(SidebarSections, props);
}
function SidebarSections(props) {
 const {list, rowState, pinnedSessionIds, allSessionIds, t} = props;
 const statuses = props.useSessionStatus(s => s);
 const panelActive = props.usePanelInfo(info => info.activePanelId !== null);
 const currentId = panelActive ? undefined : Object.values(list.byId).find(s => (s.retainedBy.mainView ?? 0) > 0)?.id;
 const folded = props.sectionFolded;
 const setFolded = props.setSectionFolded;
 const pins = new Set(pinnedSessionIds);
 const archived = new Set(rowState.archivedSessionIds);
 const activeState = {...rowState, archivedFilter: 'default'};
 const pinRows = rowState.archivedFilter === 'only' ? [] : deriveFlat(list, pinnedSessionIds.filter(id => !archived.has(id)), activeState, statuses);
 const recentRows = rowState.archivedFilter === 'only' ? [] : deriveFlat(list, orderByRecency(allSessionIds, list.byId).filter(id => !pins.has(id) && !archived.has(id)), activeState, statuses);
 const revealSection = props.revealSessionId === undefined ? undefined : pins.has(props.revealSessionId) ? 'pinned' : 'recents';
 react.useEffect(() => {
  if (revealSection !== undefined) setFolded(state => ({...state, [revealSection]: false}));
 }, [props.revealSessionId, revealSection]);
 const css = WorkspaceBrowser_module_css_default;
 const rows = (key, nodes) => react.createElement(_deepseek_ai_dsh_client_ui_primitives.HoverCardGroup, {className: clsx(css.treeBody, css.wide)},
  react.createElement(_deepseek_ai_dsh_client_ui_primitives.AnimatedRows, {className: clsx(css.list, css.flatList), role: 'tree', label: t('sections.' + key), rowKeys: nodes.map(node => 'session:' + node.id), ready: list.phase === 'ready' && props.workspaceReady, resetKey: rowState.archivedFilter}, nodes.map(node => react.createElement(SessionNodeItem, {
   key: node.id, node, currentId, now: Date.now(), onOpen: props.open,
   onRenameRequest: props.onSessionRenameRequest, renderSlot: props.renderSlot,
   renderFactorySlot: props.renderFactorySlot, useContextMenu: props.useContextMenu,
   useContextMenuTarget: props.useContextMenuTarget, useSessionAccess: props.useSessionAccess,
   onReveal: !folded[key] && node.id === props.revealSessionId ? () => props.onSessionRevealed(node.id) : undefined,
   home: props.home, t,
  }))));
 const section = (key, body) => react.createElement('section', {'data-dsh-section': key, key},
  react.createElement('button', {
   type: 'button', className: css.sectionHeader, 'aria-expanded': !folded[key],
   'aria-controls': 'dsh-sidebar-sections-' + key,
   style: {width: '100%', border: 0, background: 'transparent', cursor: 'pointer', color: 'var(--dsw-alias-label-tertiary)', textAlign: 'start', justifyContent: 'flex-start', font: 'inherit', paddingRight: '8px'},
   onClick: () => setFolded(state => ({...state, [key]: !state[key]})),
  }, react.createElement('span', {className: css.sectionLabel}, t('sections.' + key)),
     react.createElement('span', {'aria-hidden': true, style: {marginInlineStart: 'auto', display: 'inline-flex', transform: folded[key] ? undefined : 'rotate(90deg)'}}, react.createElement(_deepseek_ai_dsh_client_ui_primitives.IconTriangleRightFillRegular, {size: 12}))),
  react.createElement('div', {id: 'dsh-sidebar-sections-' + key, hidden: !!folded[key]}, body));
 return react.createElement(react.Fragment, null,
  section('pinned', rows('pinned', pinRows)),
  section('projects', react.createElement(SessionTree, {...props,
   // Search reveals exactly one aggregate occurrence, never a hidden duplicate.
   revealSessionId: undefined,
   // SessionTree discovers loose rows from list.ids, not its ordering hint.
   list: {...list, ids: list.ids.filter(id => archived.has(id) || props.workspaces.some(w => w.sessionIds.includes(id)))},
   ungroupedSessionIds: props.ungroupedSessionIds.filter(id => archived.has(id)),
  })),
  section('recents', rows('recents', recentRows)));
}
