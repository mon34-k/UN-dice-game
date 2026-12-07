const characters=['永續環保大使','聯合國實習生','地球守護者'];
const descriptions={'永續環保大使':'研究員','聯合國實習生':'工程師','地球守護者':'場勘'};
const characterIcons={'永續環保大使':'🔬','聯合國實習生':'🛠️','地球守護者':'🧭'};
let game=null, setupConfirmed=false;
const $=id=>document.getElementById(id);
function fields(){let count=+$('playerCount').value; $('playerFields').innerHTML='';for(let i=0;i<count;i++){let div=document.createElement('div');div.className='player-field';div.innerHTML=`<input aria-label="玩家${i+1}名稱" placeholder="玩家${i+1}名稱" maxlength="18" value="玩家${i+1}" id="name${i}"><select aria-label="玩家${i+1}角色" id="char${i}">${characters.map((c,j)=>`<option value="${c}" ${j===i?'selected':''}>${c}</option>`).join('')}</select>`;$('playerFields').append(div)}setupConfirmed=false;$('startBtn').disabled=true;$('rollBtn').disabled=true}
const boardCoords={0:[7.5,18],1:[19,18],2:[33,18],3:[48,18],4:[63,18],5:[79,18],6:[92,29],7:[78,29],8:[62,29],9:[47,29],10:[20,29],11:[9,42],12:[25,42],13:[42,42],14:[59,42],15:[78,42],16:[92,54],17:[78,54],18:[60,54],19:[42,54],20:[20,54],21:[9,66],22:[25,66],23:[42,66],24:[60,66],25:[78,66],26:[92,78],27:[78,78],28:[60,78],29:[42,78],30:[20,78],31:[20,90],32:[40,90],33:[60,90],34:[77,90],35:[91,90]};
function makeBoard(){let layer=$('boardTokens');layer.innerHTML='';for(let n=0;n<=35;n++){let marker=document.createElement('div');marker.className='board-marker';marker.dataset.position=n;marker.style.left=boardCoords[n][0]+'%';marker.style.top=boardCoords[n][1]+'%';marker.setAttribute('aria-label',`第${n}格玩家棋子`);layer.append(marker)}}
async function api(url,body){let r=await fetch(url,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});let data=await r.json();if(!r.ok)throw Error(data.error||'操作失敗');return data}
function showError(e){alert(e.message)}
$('playerCount').addEventListener('change',fields);fields();
$('setupBtn').onclick=async()=>{try{let players=Array.from({length:+$('playerCount').value},(_,i)=>({name:$(`name${i}`).value,character:$(`char${i}`).value}));game=await api('/api/setup',{players});setupConfirmed=true;$('startBtn').disabled=false;render();$('gameStatus').textContent='玩家已設定';}catch(e){showError(e)}};
$('startBtn').onclick=async()=>{try{game=await api('/api/start',{});$('startBtn').disabled=true;$('rollBtn').disabled=false;render();}catch(e){showError(e)}};
$('rollBtn').onclick=async()=>{try{
 $('rollBtn').disabled=true;const before=structuredClone(game);$('dice').classList.add('rolling');await wait(720);
 game=await api('/api/roll',{});$('dice').classList.remove('rolling');render();
 const rec=game.log.at(-1);if(rec?.movement&&window.animate3DMove)await window.animate3DMove(before.current_player,rec.movement.from,rec.movement.to,game.players);
 if(rec?.tile?.type==='event'){const effect=rec.tile.effect;if(effect&&window.animate3DMove)await window.animate3DMove(before.current_player,effect.from,effect.to,game.players);showEvent(rec.tile,true);}
 if(game.pending_card){showCardChooser();return;}
 if(game.finished)showWinner();
 }catch(e){$('dice').classList.remove('rolling');showError(e);$('rollBtn').disabled=!game?.started||game?.finished||!!game?.pending_card}};
$('resetBtn').onclick=async()=>{if(!confirm('確定重新開始？目前進度將清除。'))return;game=await api('/api/reset',{});setupConfirmed=false;$('startBtn').disabled=true;$('rollBtn').disabled=true;fields();render()};
function render(){
 if(!game)return;
 makeBoard();
 if(window.update3DPlayers) window.update3DPlayers(game.players||[]);
 game.players.forEach((p,i)=>{
  const marker=$('boardTokens').querySelector(`[data-position="${Math.min(35,p.position)}"]`);
  const token=document.createElement('span');
  token.className=`token t${i}`;
  token.innerHTML=`<span class="token-icon">${characterIcons[p.character]||'👤'}</span><span class="token-name">${escapeHtml(p.name)}</span>`;
  token.title=`${p.name}｜${p.character}｜第${p.position}格`;
  token.setAttribute('aria-label',token.title);
  marker.append(token);
 });
 $('playersStatus').innerHTML=game.players.map((p,i)=>`<div class="player-row"><div class="avatar">${characterIcons[p.character]||'👤'}</div><div class="player-meta"><strong>${escapeHtml(p.name)}</strong><small>${escapeHtml(p.character)} · ${descriptions[p.character]||''}</small><div class="progress"><span style="width:${Math.min(100,p.position/35*100)}%"></span></div></div><div class="position">${p.position}<small>/35</small></div></div>`).join('');
 let cp=game.players.find(p=>p.id===game.current_player);
 $('turnInfo').textContent=game.finished?'遊戲已結束':game.started?`輪到 ${cp?.name||'玩家'}｜${cp?.character||''}｜第 ${cp?.position||0} 格`:'完成玩家設定後開始';
 $('rollBtn').disabled=!game.started||game.finished||!!game.pending_card||!$('modal').classList.contains('hidden');
 $('gameStatus').textContent=game.finished?'遊戲結束':game.started?'進行中':'尚未開始';
 $('diceLabel').textContent=game.last_roll?`上次擲出 ${game.last_roll} 點`:'等待擲骰';
 if(game.last_roll)$('dice').textContent=['⚀','⚁','⚂','⚃','⚄','⚅'][game.last_roll-1];
 $('log').innerHTML=game.log.slice().reverse().map(l=>{
  const summary=l.summary||l.text||`${l.player||'系統'} 擲出 ${l.roll??''} 點`;
  const who=l.player?`<strong>${escapeHtml(l.player)}</strong>`:'<strong>系統</strong>';
  return `<div class="log-entry">${who}<span>${escapeHtml(summary.replace(l.player||'\u0000','').trim())}</span></div>`;
 }).join('');
}
function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function wait(ms){return new Promise(resolve=>setTimeout(resolve,ms))}
function showEvent(tile,autoClose=false){$('modalType').textContent=tile.type==='opportunity'?'OPPORTUNITY CARD':tile.type==='destiny'?'DESTINY CARD':'SDGs EVENT';$('modalTitle').textContent=tile.type==='event'?'SDGs事件發生':tile.type==='opportunity'?'抽到機會卡！':'抽到命運卡！';$('modalText').textContent=tile.event||tile.card?.event||'特殊效果';let effects=tile.effect;let text='';if(Array.isArray(effects))text=effects.map(x=>`${x.from} → ${x.to}`).join(' / ');else if(effects)text=`位置 ${effects.from} → ${effects.to}`;if(tile.card?.move)text+=`　${tile.card.move>0?'前進':'後退'} ${Math.abs(tile.card.move)} 格`;if(tile.other_player)text+=`｜影響右手邊玩家：${tile.other_player}`;$('modalMove').textContent=text;$('modal').classList.remove('hidden');$('modal').querySelector('.modal-card').classList.toggle('card-reveal',tile.type!=='event');$('rollBtn').disabled=true;if(autoClose){clearTimeout(window.eventCloseTimer);window.eventCloseTimer=setTimeout(closeEventModal,3000)}}
function closeEventModal(){clearTimeout(window.eventCloseTimer);$('modal').classList.add('hidden');$('modal').querySelector('.modal-card').classList.remove('card-reveal');if(game&&!game.finished&&!game.pending_card)$('rollBtn').disabled=false}
function showCardChooser(){const pending=game.pending_card;if(!pending)return;const kind=pending.kind;$('cardChooserType').textContent=kind==='opportunity'?'OPPORTUNITY CARD':'DESTINY CARD';$('cardChooserTitle').textContent=`${pending.player}，請選擇一張${kind==='opportunity'?'機會卡':'命運卡'}`;const grid=$('cardGrid');grid.innerHTML='';(pending.cards||[]).forEach((card,i)=>{const b=document.createElement('button');b.className='select-card';b.innerHTML=`<span class="card-number">CARD ${String(i+1).padStart(2,'0')}</span><span class="card-copy">${escapeHtml(card.event)}</span><span class="card-hint">${card.move>0?'可能前進':card.move<0?'可能後退':'特殊效果'}</span>`;b.onclick=()=>chooseCard(i,b);grid.append(b)});$('cardChooser').classList.remove('hidden');$('rollBtn').disabled=true}
async function chooseCard(index,button){try{document.querySelectorAll('.select-card').forEach(b=>b.disabled=true);button.classList.add('chosen');const before=structuredClone(game);const old=before.players.find(p=>p.id===before.current_player);game=await api('/api/select-card',{index});$('cardChooser').classList.add('hidden');render();const rec=game.log.at(-1),tile=rec?.tile;if(tile){const effect=tile.effect;if(Array.isArray(effect)){if(window.animate3DMove)await window.animate3DMove(old.id,effect[0].from,effect[0].to,game.players)}else if(effect&&window.animate3DMove)await window.animate3DMove(old.id,effect.from,effect.to,game.players);showEvent(tile,false);$('modal').querySelector('.modal-card').classList.add('card-reveal');$('modalTitle').textContent=tile.card.event;$('modalText').textContent=tile.type==='opportunity'?'機會卡效果':'命運卡效果';clearTimeout(window.eventCloseTimer);window.eventCloseTimer=setTimeout(closeEventModal,3000);}if(game.finished)showWinner();}catch(e){showError(e);$('cardChooser').classList.add('hidden');$('rollBtn').disabled=!game?.finished&&!game?.pending_card}}
function showWinner(){let w=game.players.find(p=>p.id===game.winner);$('modalType').textContent='GAME OVER';$('modalTitle').textContent=w?`🏆 ${w.name} 獲勝！`:'🏁 時間到，位置並列！';$('modalText').textContent=w?`${w.character} 成功抵達第 ${w.position} 格。V1.0 結束畫面以文字呈現，鈔票演出留待動畫階段。`:game.players.map(p=>`${p.name}：${p.position} 格`).join('　');$('modalMove').textContent=game.finish_reason==='time'?'30 分鐘時間到':'抵達／超過第 35 格';$('modal').classList.remove('hidden')}
$('closeModal').onclick=$('modalOk').onclick=closeEventModal;
async function refresh(){try{if(game?.started&&!game.finished){const previousLogLength=game.log.length;game=await api('/api/state');let s=game.remaining_seconds;$('timer').textContent=`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;render();if(game.pending_card&&$('cardChooser').classList.contains('hidden'))showCardChooser();if(game.finished)showWinner();}}catch(e){console.warn(e)}}setInterval(refresh,1000);
