import fs from 'node:fs';
import crypto from 'node:crypto';
const base = new URL('../', import.meta.url);
const read = p => fs.readFileSync(new URL(p, base), 'utf8');
let code = read('upstream/lib/client.js');
if (crypto.createHash('sha256').update(code).digest('hex') !== '9695de66609c6fbe0857da1d1b4b7456a543b962bf1c19ab210ec5ef688cf9c7') throw new Error('Unsupported upstream artifact; review and revalidate before upgrading');
const once = (from, to) => {
 if (code.split(from).length !== 2) throw new Error('Upstream boundary changed: ' + from.slice(0, 80));
 code = code.replace(from, to);
};
once('id:`@deepseek-ai/dsh-client-ui-workspace`', 'id:`@local/dsh-sidebar-sections`');
const start = code.indexOf('function WorkspaceBrowser(');
const end = code.indexOf('function ', start + 10);
let browser = code.slice(start, end);
const bodyStart = browser.lastIndexOf(':groupBy===`flat`?');
const bodyEnd = browser.indexOf('))}),workspaceActionRequest', bodyStart);
if (bodyStart < 0 || bodyEnd < 0) throw new Error('Browser body boundary changed');
browser = browser.slice(0, bodyStart) + `:ReactSections({useSessionAccess,useWorkspaceAccess,usePanelInfo,list,shortcuts,useSessionStatus,onSessionRenameRequest:requestSessionRename,renderSlot,renderFactorySlot,useContextMenu,useContextMenuTarget,workspaces:orderedWorkspaces,ungroupedSessionIds:orderedUngroupedSessionIds,workspaceReady,nestWorkspaces:groupBy==='workspace-tree',animationResetKey:groupBy+'/'+orderBy+'/'+archivedFilter,groupExpansion,setGroupExpanded:actions.setGroupExpanded,setSessionOrder:saveSessionOrder,rowState,onLeaveArchivedOnly:leaveArchivedOnly,startSession,open:guardedOpen,insertWorkspaceBefore,revealSessionId,onSessionRevealed:acknowledgeSessionReveal,home,t,pinnedSessionIds,allSessionIds:flatMemberIds})` + browser.slice(bodyEnd + 1);
browser = browser.replace('const home=useHostInfo', 'const [sectionFolded,setSectionFolded]=react.useState({});const home=useHostInfo').replace(':ReactSections({', ':ReactSections({sectionFolded,setSectionFolded,');
once(code.slice(start, end), browser);
const helper = read('src/sections.js');
once('function WorkspaceBrowser(', helper + '\nfunction WorkspaceBrowser(');
// Reuse the workspace locale lifecycle; only add keys, do not shadow native copy.
once('ctx.locale.register(NS,{zh,en,ja,es,fr,de,ru,pt})', 'ctx.locale.register(NS,Object.fromEntries(Object.entries({zh,en,ja,es,fr,de,ru,pt}).map(([id,dict])=>[id,{...dict,"sections.pinned":"Pinned","sections.projects":"Projects","sections.recents":"Recents"}])))');
code = '// Derived from DeepSeek Harness 0.2.2-rc.5; Copyright (c) 2026 DeepSeek; MIT. See upstream/LICENSE.\n' + code.replace('//# sourceMappingURL=client.js.map', '');
fs.writeFileSync(new URL('client.js', base), code);
console.log('Built client.js', crypto.createHash('sha256').update(code).digest('hex'));
