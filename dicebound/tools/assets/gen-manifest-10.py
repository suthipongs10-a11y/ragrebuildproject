# Writes raw/10_summons_arts/manifest.csv from the summary table of docs/ART_REQUEST_10.md plus the piece names below.
import re, csv, io
def pre(p, names): return [f'{p}_{n}' for n in names]
small=['ember_wisp','stone_pup','dew_sprite','gale_hawk','grave_imp']
guard=['cinder_warden','moss_sentinel','tempest_lancer']
IDS={
 'summon_small_sheet.png':(pre('summon_small',[s+'_idle' for s in small])+pre('summon_small',[s+'_attack' for s in small]),'192x192 each'),
 'summon_guardians_sheet.png':([f'summon_guardian_{g}_{p}' for g in guard for p in ('idle','attack','hurt')],'256x256 per cell'),
 'item_new_weapons.png':(pre('item_art',['lanternwisp_rod','tallybone_saber','ringstring_bow','bloodtithe_glaive','vesper_censer','hourglass_wand']),'128x128 each'),
 'item_new_armors.png':(pre('item_art',['emberkin_cuirass','pipmail_brigandine','second_thought_vest','chainlink_hauberk','hollow_crown_mail','mourners_plate']),'128x128 each'),
 'item_new_accessories.png':(pre('item_art',['hollow_lantern','loaded_knucklebone','wayfarers_compass','cracked_tithe_seal','spare_pip_charm','ashen_phoenix_locket']),'128x128 each'),
 'icons_skills_special.png':(pre('icon_skill',['choir_of_wisps','bastion_stance','fate_fletching','doomsigil','blood_oath']),'128x128 each'),
 'icons_divine_arts.png':(pre('icon_divine',['dawnsplitter','aegis','gale_rain','moonless_paradox','sunrise_covenant','trinity_barrage','ladder_of_dawn','crown_of_fate']),'128x128 each'),
 'ui_quest_stamps.png':(pre('ui_quest_stamps',['done','failed','reward']),'128x128 each'),
 'ui_chip_tree_nodes.png':(pre('ui_chip_node',['locked','available','owned','keystone']),'128x128 each'),
}
POSES={'summon_dragon_ashmaw.png':['enter','idle','attack','hurt'],'summon_dragon_moonscale.png':['enter','idle','cast','hurt'],'boss_cinder_confessor.png':['idle','attack','hurt','cast']}
SINGLE={'summon_dragon_ashmaw_portrait.png':'768x768','summon_dragon_moonscale_portrait.png':'768x768','boss_cinder_confessor_portrait.png':'768x768','banner_divine_art_en.png':'768 wide','banner_divine_art_th.png':'768 wide','ui_divine_cutin.png':'1024 wide','ui_quest_scroll.png':'1024 wide','tile_cursed_overlay.png':'256x256','bg_chip_tree.png':'1920x1080','bg_trial_ashen.png':'1920x1080'}
rows=[]
for line in open('docs/ART_REQUEST_10.md',encoding='utf-8'):
    m=re.match(r'^\| (\d+) \| ([^|]+) \| `([^`]+)` \| (\d+x\d+) \| (magenta|black|scene) \| ([^|]+) \|$',line.strip())
    if not m: continue
    no,title,f,canvas,bg,how=m.groups(); stem=f[:-4]
    g=re.match(r'(\d+) (?:ชิ้น|เฟรม) (\d+) แถว(?: x (\d+))?',how.strip())
    if f in SINGLE: sl,final,n='single image',SINGLE[f],0
    elif f in POSES: sl,final,n=f"slice {len(POSES[f])} cells: {', '.join(POSES[f])}",'512x512 per cell',4
    elif f in IDS:
        n=int(g.group(1)); r=int(g.group(2)); c=n//r; assert len(IDS[f][0])==n,f
        sl,final=f"slice {c}x{r}: {', '.join(IDS[f][0])}",IDS[f][1]
    else:
        assert bg=='black',f; n=6; sl='slice 3x2'; final='384x384 per frame' if 'divine' in f else '256x256 per frame'
    t=f'ข้อ {no}: {title.strip()}'+(f" ({n} {'เฟรม' if bg=='black' else 'ชิ้น'})" if n else '')
    rows.append(['10_summons_arts',f'S{int(no):02d}-{stem}',t,f,canvas,bg,sl,final,f'docs/ART_REQUEST_10.md#{no}'])
assert len(rows)==34,len(rows)
out=io.StringIO(); w=csv.writer(out,lineterminator='\n'); w.writerow('pack,prompt_id,title_th,save_as,gen_size,background,slice,final_size,prompt_file'.split(',')); w.writerows(rows)
open('raw/10_summons_arts/manifest.csv','w',encoding='utf-8').write('﻿'+out.getvalue())
print('rows',len(rows))
