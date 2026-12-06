[
  {
    "id": "ach_first_rare",
    "name_en": "Something Shiny",
    "name_th": "ของเงาวับ",
    "desc_en": "Find your first Rare item drop.",
    "desc_th": "ได้ไอเทมระดับหายากชิ้นแรก",
    "condition": "ItemDropped with rarity == rare, lifetime count >= 1",
    "hidden": false,
    "tier": "bronze"
  },
  {
    "id": "ach_pack_rat",
    "name_en": "Pack Rat",
    "name_th": "หนูเก็บของ",
    "desc_en": "Fill all 10 bag slots at the same time.",
    "desc_th": "เก็บของจนกระเป๋าเต็มทั้ง 10 ช่อง",
    "condition": "BagChanged with occupied_slots == 10, count >= 1",
    "hidden": false,
    "tier": "bronze"
  },
  {
    "id": "ach_dressed_for_road",
    "name_en": "Dressed for the Road",
    "name_th": "แต่งตัวออกเดินทาง",
    "desc_en": "Equip an item on a hero from the equip screen.",
    "desc_th": "สวมไอเทมให้ฮีโร่จากหน้าจออุปกรณ์",
    "condition": "ItemEquipped, lifetime count >= 1",
    "hidden": false,
    "tier": "bronze"
  },
  {
    "id": "ach_practice_makes_perfect",
    "name_en": "Practice Makes Perfect",
    "name_th": "ฝึกจนชำนาญ",
    "desc_en": "Raise any skill to level 2.",
    "desc_th": "อัปสกิลใดก็ได้เป็นเลเวล 2",
    "condition": "SkillLevelUp with new_level >= 2, count >= 1",
    "hidden": false,
    "tier": "bronze"
  },
  {
    "id": "ach_lucky_pocket",
    "name_en": "Lucky Pocket",
    "name_th": "กระเป๋าโชคดี",
    "desc_en": "Pick up your first charm.",
    "desc_th": "ได้เครื่องรางชิ้นแรก",
    "condition": "CharmAcquired, lifetime count >= 1",
    "hidden": false,
    "tier": "bronze"
  },
  {
    "id": "ach_gentle_push",
    "name_en": "A Gentle Push",
    "name_th": "ผลักเบา ๆ",
    "desc_en": "Use a nudge to shift your roll by 1.",
    "desc_th": "ใช้ขยับเพื่อเลื่อนผลทอยไป 1 ช่อง",
    "condition": "NudgeUsed, lifetime count >= 1",
    "hidden": false,
    "tier": "bronze"
  },
  {
    "id": "ach_twin_sparks",
    "name_en": "Twin Sparks",
    "name_th": "คู่แฝด",
    "desc_en": "Roll your first pair.",
    "desc_th": "ทอยได้คู่เป็นครั้งแรก",
    "condition": "RollComboTriggered with combo_type == pair, lifetime count >= 1",
    "hidden": false,
    "tier": "bronze"
  },
  {
    "id": "ach_spark_between_tiles",
    "name_en": "Spark Between Tiles",
    "name_th": "ประกายเชื่อมช่อง",
    "desc_en": "Trigger a lightning chain between same-kind tiles.",
    "desc_th": "เกิดสายฟ้าเชื่อมช่องระหว่างช่องชนิดเดียวกัน",
    "condition": "ChainTriggered with chain_length >= 2, lifetime count >= 1",
    "hidden": false,
    "tier": "bronze"
  },
  {
    "id": "ach_bone_collector",
    "name_en": "Bone Collector",
    "name_th": "นักสะสมกระดูก",
    "desc_en": "Earn 100 Bone Chips across all your runs.",
    "desc_th": "สะสมเศษกระดูกเต๋าครบ 100 ชิ้น",
    "condition": "Sum of BoneChipsEarned.amount (lifetime, all runs) >= 100",
    "hidden": false,
    "tier": "bronze"
  },
  {
    "id": "ach_into_the_gale",
    "name_en": "Into the Gale",
    "name_th": "ฝ่าสายลม",
    "desc_en": "Finish a lap on Gale Road.",
    "desc_th": "เดินครบ 1 รอบบน Gale Road",
    "condition": "LapCompleted with map_id == gale_road, lifetime count >= 1",
    "hidden": false,
    "tier": "bronze"
  },
  {
    "id": "ach_legend_in_the_bag",
    "name_en": "Legend in the Bag",
    "name_th": "ตำนานในกระเป๋า",
    "desc_en": "Find a Legendary item drop.",
    "desc_th": "ได้ไอเทมระดับตำนาน",
    "condition": "ItemDropped with rarity == legendary, lifetime count >= 1",
    "hidden": false,
    "tier": "silver"
  },
  {
    "id": "ach_pockets_full_of_luck",
    "name_en": "Pockets Full of Luck",
    "name_th": "โชคเต็มกระเป๋า",
    "desc_en": "Hold 6 charms at the same time.",
    "desc_th": "ถือเครื่องรางครบ 6 ชิ้นพร้อมกัน",
    "condition": "CharmAcquired with held_charm_count == 6 within a single run, count >= 1",
    "hidden": false,
    "tier": "silver"
  },
  {
    "id": "ach_straight_to_the_point",
    "name_en": "Straight to the Point",
    "name_th": "เรียงสวยตรงเป้า",
    "desc_en": "Roll a straight.",
    "desc_th": "ทอยได้เรียง",
    "condition": "RollComboTriggered with combo_type == straight, lifetime count >= 1",
    "hidden": false,
    "tier": "silver"
  },
  {
    "id": "ach_chain_reaction",
    "name_en": "Chain Reaction",
    "name_th": "ปฏิกิริยาลูกโซ่",
    "desc_en": "Link 4 or more tiles in a single lightning chain.",
    "desc_th": "เชื่อมสายฟ้าได้ 4 ช่องขึ้นไปในครั้งเดียว",
    "condition": "ChainTriggered with chain_length >= 4, count >= 1",
    "hidden": false,
    "tier": "silver"
  },
  {
    "id": "ach_hard_road_home",
    "name_en": "Hard Road Home",
    "name_th": "เส้นทางโหดกลับบ้าน",
    "desc_en": "Win a run on Hard (15 laps).",
    "desc_th": "ชนะ 1 เกมในระดับ Hard (15 รอบ)",
    "condition": "RunWon with difficulty == hard, lifetime count >= 1",
    "hidden": false,
    "tier": "silver"
  },
  {
    "id": "ach_honed_edge",
    "name_en": "Honed Edge",
    "name_th": "คมขึ้นทุกวัน",
    "desc_en": "Raise a skill to level 3.",
    "desc_th": "อัปสกิลเป็นเลเวล 3",
    "condition": "SkillLevelUp with new_level >= 3, count >= 1",
    "hidden": false,
    "tier": "silver"
  },
  {
    "id": "ach_tailwind_to_the_gate",
    "name_en": "Tailwind to the Gate",
    "name_th": "ลมส่งถึงประตู",
    "desc_en": "Land on a boss gate thanks to a +1 wind step on Gale Road.",
    "desc_th": "ลมดัน +1 ก้าวจนหยุดที่ประตูบอสพอดี",
    "condition": "PawnLanded with map_id == gale_road, tile_type == boss_gate, wind_modifier == +1, and the tile reached by the roll alone (without wind) != boss_gate; count >= 1",
    "hidden": true,
    "tier": "silver"
  },
  {
    "id": "ach_bare_hands",
    "name_en": "Bare Hands",
    "name_th": "มือเปล่าลุยนรก",
    "desc_en": "Reach lap 5 on Hell without holding any charms.",
    "desc_th": "ถึงรอบที่ 5 ในโหมด Hell โดยไม่มีเครื่องราง",
    "condition": "LapCompleted with difficulty == hell and lap_number >= 5, where CharmAcquired count in this run == 0",
    "hidden": true,
    "tier": "silver"
  },
  {
    "id": "ach_sixes_wild",
    "name_en": "Sixes Wild",
    "name_th": "หกล้วน",
    "desc_en": "Roll a triple of sixes.",
    "desc_th": "ทอยได้ตองหกสามใบ",
    "condition": "RollComboTriggered with combo_type == triple and face_value == 6, count >= 1",
    "hidden": true,
    "tier": "silver"
  },
  {
    "id": "ach_out_of_the_fire",
    "name_en": "Out of the Fire",
    "name_th": "รอดจากไฟนรก",
    "desc_en": "Win a run on Hell (20 laps).",
    "desc_th": "ชนะ 1 เกมในระดับ Hell (20 รอบ)",
    "condition": "RunWon with difficulty == hell, lifetime count >= 1",
    "hidden": false,
    "tier": "gold"
  },
  {
    "id": "ach_touch_of_the_divine",
    "name_en": "A Touch of the Divine",
    "name_th": "สัมผัสแห่งพระเจ้า",
    "desc_en": "Find a Divine item drop.",
    "desc_th": "ได้ไอเทมระดับพระเจ้า",
    "condition": "ItemDropped with rarity == divine, lifetime count >= 1",
    "hidden": true,
    "tier": "gold"
  },
  {
    "id": "ach_heart_of_stone",
    "name_en": "Heart of Stone",
    "name_th": "หัวใจหิน",
    "desc_en": "Win a Hard run without ever losing a heart.",
    "desc_th": "ชนะระดับ Hard โดยไม่เสียหัวใจเลย",
    "condition": "RunWon with difficulty == hard and HeartLost count == 0 in that run",
    "hidden": false,
    "tier": "gold"
  },
  {
    "id": "ach_charm_collector",
    "name_en": "Charm Collector",
    "name_th": "นักสะสมเครื่องราง",
    "desc_en": "Pick up all 55 different charms across your runs.",
    "desc_th": "สะสมเครื่องรางครบทั้ง 55 ชนิด",
    "condition": "Distinct charm_id values in CharmAcquired (lifetime, all runs) >= 55",
    "hidden": false,
    "tier": "gold"
  },
  {
    "id": "ach_storm_walker",
    "name_en": "Storm Walker",
    "name_th": "ผู้เดินฝ่าพายุ",
    "desc_en": "Win a
