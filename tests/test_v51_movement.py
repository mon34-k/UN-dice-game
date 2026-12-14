from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_dice_result_is_announced_before_player_movement():
    source = (ROOT / "static" / "game.js").read_text(encoding="utf-8")
    roll = source[source.index("$('rollBtn').onclick="):source.index("$('resetBtn').onclick=")]
    assert "rollAnnouncement=Number(game.last_roll)" in roll
    assert "你骰到 ${rollAnnouncement} 點！" in roll
    assert "await wait(1500)" in roll
    assert roll.index("await wait(1500)") < roll.index("animateIndexTokenMove(current.id,from,landing)")
    assert "$('lastRoll').textContent=String(rollAnnouncement)" in roll


def test_event_modal_keeps_title_and_shows_only_movement_detail():
    source = (ROOT / "static" / "game.js").read_text(encoding="utf-8")
    assert "p.kind==='event'?'':(p.message||'')" in source
    assert "移動內容：${verb}" in source


def test_text_board_tokens_are_animated_one_tile_at_a_time():
    source = (ROOT / "static" / "game.js").read_text(encoding="utf-8")
    assert "async function animateIndexTokenMove" in source
    assert "for(let pos=from+direction" in source
    assert "data-position" in source


def test_3d_movement_is_segmented_and_faces_each_segment_direction():
    source = (ROOT / "static" / "scene3d.js").read_text(encoding="utf-8")
    assert "for(let pos=from+direction" in source
    assert "actor.rotation.y=Math.atan2(dx,dz)" in source
    assert "actor.position.lerpVectors(previous,target,eased)" in source
    assert "addTile(35,4.04,-3.36,'finish','任務終點')" in source


def test_event_modal_is_rendered_after_movement_flow():
    source = (ROOT / "static" / "game.js").read_text(encoding="utf-8")
    roll = source[source.index("$('rollBtn').onclick="):source.index("$('resetBtn').onclick=")]
    assert roll.index("animateIndexTokenMove(current.id,from,landing)") < roll.rindex("render();")
    assert "deferredEventMove={playerId:current.id,from:landing,to:p.after}" in roll
    assert "render(true,true,false,{[current.id]:landing})" in roll


def test_event_effect_waits_until_after_event_modal_confirmation():
    source = (ROOT / "static" / "game.js").read_text(encoding="utf-8")
    handler = source[source.index("$('modalContinue').onclick="):source.index("$('rollBtn').onclick=")]
    assert handler.index("if(deferredEventMove)") < handler.index("animatePlayerMove(move.playerId,move.from,move.to")
    assert handler.index("animateIndexTokenMove(move.playerId,move.from,move.to)") < handler.index("api('/api/continue'")
    roll = source[source.index("$('rollBtn').onclick="):source.index("$('resetBtn').onclick=")]
    assert roll.index("animateIndexTokenMove(current.id,from,landing)") < roll.index("render(true,true,false,{[current.id]:landing})")
    assert "if(p?.kind==='event')" in roll


def test_3d_actor_uses_same_board_height_when_idle_and_walking():
    source = (ROOT / "static" / "scene3d.js").read_text(encoding="utf-8")
    assert "const ACTOR_FLOOR_Y = 0.22" in source
    assert "const lane=playerLaneOffset(index,total)" in source
    assert "new THREE.Vector3(4.04+lane,ACTOR_FLOOR_Y,-3.36)" in source
    assert "new THREE.Vector3(-6.15+lane,ACTOR_FLOOR_Y,3.36)" in source
    assert "new THREE.Vector3((col-2)*2.02+lane,ACTOR_FLOOR_Y,(3-row)*1.12)" in source
    assert "if(!actor.userData.running)actor.position.copy(pos)" in source


def test_board_label_sprites_respect_depth_buffer():
    source = (ROOT / "static" / "scene3d.js").read_text(encoding="utf-8")
    assert "depthTest:true,depthWrite:false" in source


def test_players_use_separate_parallel_lanes_on_shared_tiles_and_paths():
    source = (ROOT / "static" / "scene3d.js").read_text(encoding="utf-8")
    assert "function playerLaneOffset(index,total)" in source
    assert "if(total===2)return index===0?-.62:.62" in source
    assert "return [-.62,0,.62][index%3]" in source
    assert "g.scale.setScalar(.86)" in source


def test_text_board_keeps_multiple_tokens_side_by_side():
    source = (ROOT / "static" / "style.css").read_text(encoding="utf-8")
    assert ".tokens{display:flex;align-items:flex-end;justify-content:flex-start;gap:7px;flex-wrap:nowrap" in source
