/* Schematic gesture atlas; decorative SVG contains no safety-critical text. */
const GESTURES={
 panure:[['Fariner','dust'],['Tremper dans l’œuf','dip'],['Enrober de chapelure','crumb']],
 marinade:[['Découper','cut'],['Verser la marinade','pour'],['Mélanger','mix']],
 boulettes:[['Mélanger','mix'],['Former les boulettes','shape'],['Disposer sans chevaucher','tray']],
 decoupe:[['Découper','cut'],['Assaisonner','dust'],['Disposer dans le tiroir','tray']],
 montage:[['Préparer la bolognaise','simmer'],['Préparer la béchamel','mix'],['Alterner les couches','layer']],
 cordon:[['Aplatir le poulet','cut'],['Garnir jambon et fromage','layer'],['Refermer','fold'],['Fariner','dust'],['Tremper dans l’œuf','dip'],['Enrober de chapelure','crumb']],
 falafel:[['Mixer les pois chiches','mix'],['Former les galettes','shape'],['Disposer les galettes','tray']],
 tofu:[['Couper le tofu en dés','cut'],['Enrober avec farine et soja','mix'],['Disposer les dés','tray']],
 gyros:[['Tailler en lamelles','cut'],['Mariner au citron et aux épices','mix'],['Répartir poulet et potatoes','tray']]
};
function gestureSvg(kind){
 let base='<rect x="14" y="12" width="292" height="156" rx="18" fill="#f3efe3"/><path d="M25 145H295" stroke="#ded5c4" stroke-width="2"/>';
 let food='<path d="M112 98Q91 76 122 67Q148 56 181 71Q203 88 182 109Q157 119 112 98Z" fill="#d78d72" stroke="#a86453" stroke-width="2"/>';
 let bowl='<path d="M82 88Q90 150 160 150Q230 150 238 88" fill="#b9c9b9" stroke="#78967e" stroke-width="2"/><ellipse cx="160" cy="88" rx="78" ry="17" fill="#e5ddbe" stroke="#78967e" stroke-width="2"/>';
 let specks=Array.from({length:12},(_,i)=>'<circle cx="'+(100+i*11)+'" cy="'+(58+(i%3)*8)+'" r="2.8" fill="#b9995b" class="motion-fall" style="--d:'+i*.07+'s"/>').join('');
 let scene='';
 switch(kind){
 case 'cut':scene='<rect x="66" y="76" width="180" height="62" rx="8" fill="#d5aa78"/>'+food+'<g class="motion-chop"><path d="M85 54H210L194 83H85Z" fill="#b6bab9" stroke="#6b7475" stroke-width="2"/><rect x="208" y="53" width="50" height="16" rx="5" fill="#3c423e"/></g><path d="M133 75l-5 30m24-33-4 38m23-33-5 30" stroke="#a86453" stroke-dasharray="3 3"/>';break;
 case 'dust':case 'crumb':scene='<ellipse cx="160" cy="116" rx="100" ry="33" fill="#fffdf8" stroke="#c6bcaa" stroke-width="2"/>'+food+specks+'<g class="motion-shake"><rect x="137" y="25" width="48" height="24" rx="7" fill="#d1b584"/><path d="M143 43h36" stroke="#846f4b" stroke-dasharray="2 4"/></g>';break;
 case 'dip':scene=bowl+'<g class="motion-dip">'+food+'</g><ellipse cx="160" cy="92" rx="74" ry="9" fill="#f3c45f" opacity=".8"/>';break;
 case 'mix':case 'simmer':case 'pour':scene=bowl+'<g class="motion-stir"><path d="M168 91L220 32" stroke="#765c43" stroke-width="8" stroke-linecap="round"/><ellipse cx="164" cy="94" rx="16" ry="9" fill="#a37b52"/></g><g class="motion-orbit" fill="#c2825e"><circle cx="125" cy="87" r="9"/><circle cx="184" cy="82" r="8"/><circle cx="159" cy="99" r="7"/></g>'+(kind==='pour'?'<path class="motion-fall" d="M110 32Q135 49 150 72" fill="none" stroke="#c78f49" stroke-width="7" stroke-linecap="round"/>':'');break;
 case 'shape':scene='<rect x="76" y="105" width="168" height="32" rx="10" fill="#d5aa78"/><g class="motion-shape"><circle cx="160" cy="100" r="27" fill="#ad8853" stroke="#805d36" stroke-width="2"/></g><path d="M104 60Q130 37 148 66M216 60Q190 37 172 66" fill="none" stroke="#d8a889" stroke-width="17" stroke-linecap="round"/>';break;
 case 'tray':scene='<rect x="70" y="34" width="180" height="113" rx="14" fill="#454b46"/><rect x="80" y="44" width="160" height="92" rx="9" fill="#747c71"/>'+Array.from({length:6},(_,i)=>'<rect class="motion-place" style="--d:'+i*.2+'s" x="'+(94+(i%3)*47)+'" y="'+(58+Math.floor(i/3)*36)+'" width="31" height="24" rx="8" fill="#d8aa70" stroke="#b37b44"/>').join('');break;
 case 'layer':scene='<rect x="77" y="112" width="166" height="32" rx="9" fill="#d5aa78"/><rect x="92" y="99" width="136" height="20" rx="8" fill="#d88e77"/><rect class="motion-place" style="--d:.2s" x="101" y="81" width="118" height="18" rx="5" fill="#e9b9ac"/><rect class="motion-place" style="--d:.8s" x="110" y="64" width="100" height="17" rx="5" fill="#f5d477"/>';break;
 case 'fold':scene='<rect x="65" y="94" width="190" height="44" rx="8" fill="#d5aa78"/><path d="M90 105Q160 46 230 105Z" fill="#d88e77" stroke="#a86453" stroke-width="2"/><rect x="132" y="85" width="58" height="15" rx="4" fill="#f0c967"/><path class="motion-fold" d="M90 105Q160 46 230 105Q160 131 90 105Z" fill="#e4a58c" stroke="#a86453" stroke-width="2"/>';break;
 }
 return '<svg viewBox="0 0 320 180" role="img" aria-label="Schéma du geste">'+base+scene+'</svg>';
}
function gestureAtlas(r,g){let gs=GESTURES[r.id]||GESTURES[g.type]||GESTURES.decoupe;return '<div class="gesture-atlas"><div class="row wrap"><strong>Les gestes en mouvement</strong><button class="ghost small" onclick="toggleMotion(this)">Pause</button></div><div class="gesture-grid">'+gs.map(([label,kind],i)=>'<div class="gesture-card">'+gestureSvg(kind)+'<div><span class="gesture-index">'+(i+1)+'</span>'+esc(label)+'</div></div>').join('')+'</div></div>'}
function toggleMotion(btn){let el=btn.closest('.gesture-atlas');el.classList.toggle('paused');btn.textContent=el.classList.contains('paused')?'Animer':'Pause'}
