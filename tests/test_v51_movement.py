from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_dice_result_is_not_revealed_during_animation():
    source = (ROOT / "static" / "game.js").read_text(encoding="utf-8")
    assert "$('lastRoll').textContent=busy?'—'" in source
    assert "$('diceDisplay').textContent='🎲'" in source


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
    assert "p.after!==landing" in roll


def test_3d_actor_uses_same_board_height_when_idle_and_walking():
    source = (ROOT / "static" / "scene3d.js").read_text(encoding="utf-8")
    assert "const ACTOR_FLOOR_Y = 0.22" in source
    assert "new THREE.Vector3(4.04,ACTOR_FLOOR_Y,-3.36)" in source
    assert "new THREE.Vector3(-6.15,ACTOR_FLOOR_Y,3.36)" in source
    assert "new THREE.Vector3((col-2)*2.02+o[0],ACTOR_FLOOR_Y,(3-row)*1.12+o[1])" in source
    assert "if(!actor.userData.running)actor.position.copy(pos)" in source


def test_board_label_sprites_respect_depth_buffer():
    source = (ROOT / "static" / "scene3d.js").read_text(encoding="utf-8")
    assert "depthTest:true,depthWrite:false" in source
