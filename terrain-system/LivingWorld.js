// ============================================================
// LivingWorld — lightweight motion and rural detail for Remagen.
//
// Routes come from the already-loaded OSM road/rail network. The Rhine route
// is traced inside the rendered water mask from the historical bridge centre.
// Placements are deterministic, period-inspired scenery rather than claims
// about the exact vehicles or units present at a coordinate in March 1945.
// ============================================================

class LivingWorld {
  static AMBIENT={civil:['limousine','civilCar','pritsche','limousine','civilCarCream','sanitaet'],wagon:['horse','traktor','horse']};
  static get BUILD(){ return 22; }
  // Build 246: German column compositions (vehicle template keys). Column 0 is the road recce target of the Rhine game.
  static get GERMAN_CONVOYS(){ return [
    ['panzer4','halftrack','blitzTanker','blitz'],
    ['jagdpanther','blitz','tiger','halftrack'],
    ['blitzTanker','tiger','panzer4','blitz']
  ]; }
  // centre-to-centre distance from the locomotive+tender (24.1 m) to the Flakvierling wagon (12 m) behind it, with a 1 m coupling gap
  static get FLAKCAR_OFFSET(){ return 19.1; }
  // Build 246: OSMManager draws road ribbons 1.4 m and rail ribbons 1.2 m above the terrain mesh (OSMManager.loadTile -> _buildRibbons). Vehicles ride
  // ON that surface; before they stood at terrain +0.18 m and sank 1.2 m into the road. Keep these two in step with OSMManager.
  static get ROAD_LIFT(){ return 1.4; }
  static get RAIL_LIFT(){ return 1.2; }

  constructor(scene,terrain,osm,landmarks={}){
    this.scene=scene;this.terrain=terrain;this.osm=osm;this.landmarks=landmarks;
    this.group=new THREE.Group();this.group.name='livingWorld';scene.add(this.group);
    this.details=new THREE.Group();this.details.name='livingWorldRuralDetails';this.group.add(this.details);
    this.entities=[];this.routes={road:[],rail:[],water:[],ambient:[]};this.smokeSources=[];
    this._smokeClock=0;this._mission='';
    this._groundGroups=[];this._groundClock=0;this._groundSig=null;this._wires=null;this._wireArms={at:[-2.35,0,2.35],y:11.28};
    this._makeMaterials();
    this._buildRoutes();
    this._buildTraffic();
    this._buildRuralDetails();
    this._buildVillageDetails();
    this._buildAtmosphere();
    if(typeof RhineVillage!=='undefined'){
      this.rhineVillage=new RhineVillage(this.group,terrain,osm,landmarks,this.routes.water[0]);
      this._buildDockTraffic();
    }
    this._groundSig=this._terrainSignature();
  }

  _makeMaterials(){
    const lambert=color=>new THREE.MeshLambertMaterial({color});
    this.mat={
      olive:lambert(0x4b5138),canvas:lambert(0x77725a),dark:lambert(0x292b27),
      tyre:lambert(0x171817),steel:lambert(0x4a4b47),rust:lambert(0x63483b),
      wood:lambert(0x654a31),hay:lambert(0xa08a51),hedge:lambert(0x36552d),
      leaf:lambert(0x557044),trunk:lambert(0x51402d),cow:lambert(0x6c5d4a),
      cream:lambert(0xb6ab91),ceramic:lambert(0xd6d0bf),
      riverHull:lambert(0x414b49),deck:lambert(0x79684b)
    };
  }

  _lineLength(points){let n=0;for(let i=1;i<points.length;i++)n+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);return n;}
  _route(points,kind){
    const clean=[];
    for(const p of points)if(!clean.length||Math.hypot(p[0]-clean.at(-1)[0],p[1]-clean.at(-1)[1])>.5)clean.push(p);
    const cumulative=[0];for(let i=1;i<clean.length;i++)cumulative.push(cumulative.at(-1)+Math.hypot(clean[i][0]-clean[i-1][0],clean[i][1]-clean[i-1][1]));
    let sx=0,sz=0;for(const p of clean){sx+=p[0];sz+=p[1];}
    return {kind,points:clean,cumulative,length:cumulative.at(-1)||0,mid:[sx/clean.length,sz/clean.length]};
  }
  _collectLines(key,minLength){
    const out=[];
    for(const [tileKey,data] of this.osm.sourceTiles){
      const [tx,tz]=tileKey.split(',').map(Number),ox=tx*this.osm.tileSize,oz=tz*this.osm.tileSize;
      for(const line of data[key]||[]){
        const r=this._route(line.map(([x,z])=>[ox+x,oz+z]),key==='roads'?'road':'rail');
        if(r.points.length>2&&r.length>=minLength)out.push(r);
      }
    }
    return out;
  }
  _pickRoutes(candidates,anchors,count){
    const chosen=[];
    for(const anchor of anchors){
      let best=null,bestScore=Infinity;
      for(const r of candidates){
        if(chosen.some(q=>Math.hypot(q.mid[0]-r.mid[0],q.mid[1]-r.mid[1])<850))continue;
        const distance=Math.hypot(r.mid[0]-anchor[0],r.mid[1]-anchor[1]);
        const score=distance-Math.min(r.length,3000)*.12;
        if(score<bestScore){best=r;bestScore=score;}
      }
      if(best)chosen.push(best);
      if(chosen.length>=count)break;
    }
    if(chosen.length<count)for(const r of candidates.sort((a,b)=>b.length-a.length)){
      if(chosen.some(q=>Math.hypot(q.mid[0]-r.mid[0],q.mid[1]-r.mid[1])<850))continue;
      chosen.push(r);if(chosen.length>=count)break;
    }
    return chosen;
  }

  _buildRoutes(){
    const roadCandidates=this._collectLines('roads',850);
    const railCandidates=this._collectLines('rails',800);
    const bridge=this.landmarks.bridge||[13805,15770];
    const factory=this.landmarks.factory||[13201,20490];
    const field=this.landmarks.field||[787,18088];
    this.routes.road=this._pickRoutes(roadCandidates,[factory,bridge,field,[20500,10500]],[0,1,2,3].length);
    const ambientAnchors=[field,bridge,factory,this.landmarks.airfields?.[1]||[23600,25725],
      [14000,14000],[6000,21000],[16000,9000],[20500,10500]];
    this.routes.ambient=this._pickRoutes(roadCandidates.filter(r=>this._trafficRouteSafe(r)),ambientAnchors,8);
    this.routes.rail=this._pickRoutes(railCandidates,[bridge,factory],2);
    const water=this._traceRhineRoute(bridge,this.landmarks.bridgeSpan||[-101.5,-356.1]);
    if(water.length>500)this.routes.water=[water];
  }

  _pointOnWater(x,z){
    const index=this.osm.waterIndex;if(!index)return false;
    const bucket=index.cells.get(Math.floor(x/index.cellSize)+','+Math.floor(z/index.cellSize));
    if(!bucket)return false;
    for(const f of bucket)if(pointInPolygon(x,z,f.ring))return true;
    return false;
  }
  _waterClear(x,z,r=7){
    return [[0,0],[-r,0],[r,0],[0,-r],[0,r]].every(([dx,dz])=>this._pointOnWater(x+dx,z+dz));
  }
  _traceRhineRoute(anchor,span){
    const sl=Math.hypot(span[0],span[1])||1;
    const river=[-span[1]/sl,span[0]/sl],step=70;
    const trace=sign=>{
      const points=[[anchor[0],anchor[1]]];let dir=[river[0]*sign,river[1]*sign],cur=points[0];
      for(let n=0;n<34;n++){
        let next=null,nextDir=null;
        for(const angle of [0,-.12,.12,-.25,.25,-.42,.42,-.62,.62]){
          const c=Math.cos(angle),s=Math.sin(angle),vx=dir[0]*c+dir[1]*s,vz=-dir[0]*s+dir[1]*c;
          const q=[cur[0]+vx*step,cur[1]+vz*step];
          if(this._waterClear(q[0],q[1])){next=q;nextDir=[vx,vz];break;}
        }
        if(!next)break;
        points.push(next);cur=next;dir=nextDir;
      }
      return points;
    };
    const back=trace(-1).reverse(),forward=trace(1);
    return this._route(back.slice(0,-1).concat(forward),'water');
  }

  _box(group,w,h,d,mat,x=0,y=0,z=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);group.add(m);return m;}
  _cyl(group,r,h,mat,x=0,y=0,z=0,segments=8){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,segments),mat);m.position.set(x,y,z);group.add(m);return m;}
  _rememberMaterials(group){group.traverse(o=>{if(o.isMesh)o.userData.baseMaterial=o.material;});}

  _makeTruck(){
    const g=new THREE.Group();
    this._box(g,5.4,.45,2.15,this.mat.dark,0,.65,0);
    this._box(g,1.75,1.75,2.05,this.mat.olive,0,1.55,1.35);
    this._box(g,3.1,1.45,1.95,this.mat.canvas,0,1.48,-1.05);
    for(const z of [-1.55,1.45]){const axle=this._cyl(g,.46,2.35,this.mat.tyre,0,.48,z,10);axle.rotation.z=Math.PI/2;}
    this._rememberMaterials(g);return g;
  }
  _makeSherman(){
    const g=new THREE.Group();
    this._box(g,2.8,1.15,5.3,this.mat.olive,0,1.10,0);
    this._box(g,2.45,.38,3.7,this.mat.steel,0,1.86,-.05);
    for(const side of [-1,1]){
      this._box(g,.56,.92,4.7,this.mat.dark,side*1.53,.58,0);
      for(const z of [-1.35,-.4,.55,1.5]){
        const wheel=this._cyl(g,.34,.14,this.mat.steel,side*1.83,.55,z,10);
        wheel.rotation.z=Math.PI/2;
      }
    }
    this._cyl(g,.90,.62,this.mat.olive,0,2.35,-.26,12);
    const gun=this._cyl(g,.105,2.45,this.mat.dark,0,2.33,1.34,8);gun.rotation.x=Math.PI/2;
    this._box(g,.85,.025,.85,this.mat.cream,0,2.675,-.2);
    this._rememberMaterials(g);return g;
  }
  _makeM16(){
    const g=this._makeTruck();
    // A quad-machine-gun half-track remains identifiable while the optional GLB loads.
    const canvas=g.children.find(o=>o.material===this.mat.canvas);
    if(canvas)g.remove(canvas);
    this._box(g,2.4,.3,2.3,this.mat.olive,0,1.13,-.9);
    const shield=this._box(g,1.65,.75,.09,this.mat.steel,0,1.89,-.75);
    shield.rotation.x=.12;
    for(const x of [-.35,-.11,.11,.35]){
      const barrel=this._cyl(g,.055,1.45,this.mat.dark,x,2.22,-1.02,6);
      barrel.rotation.x=Math.PI/2;
    }
    this._rememberMaterials(g);return g;
  }
  _makeWagon(){
    const g=new THREE.Group();this._box(g,1.9,.26,3.25,this.mat.wood,0,1.0,0);
    this._box(g,.14,.72,3.35,this.mat.wood,-.92,1.42,0);this._box(g,.14,.72,3.35,this.mat.wood,.92,1.42,0);
    this._box(g,1.72,.72,.14,this.mat.wood,0,1.42,-1.58);this._box(g,1.72,.72,.14,this.mat.wood,0,1.42,1.58);
    const bale=this._cyl(g,.68,1.5,this.mat.hay,0,1.72,-.25,9);bale.rotation.z=Math.PI/2;
    for(const x of [-1.02,1.02])for(const z of [-1.08,1.08]){
      const wheel=new THREE.Mesh(new THREE.TorusGeometry(.55,.12,6,12),this.mat.dark);
      wheel.position.set(x,.66,z);wheel.rotation.y=Math.PI/2;g.add(wheel);
    }
    this._box(g,.12,.12,3.2,this.mat.wood,-.48,.8,3.05);this._box(g,.12,.12,3.2,this.mat.wood,.48,.8,3.05);
    const merged=WorldVehicles.mergeStaticByMaterial(g);merged.name='periodWagon';
    this._rememberMaterials(merged);return merged;
  }
  _makeCivilCar(){
    const g=new THREE.Group();this._box(g,4.3,.55,1.65,this.mat.dark,0,.65,0);
    this._box(g,2.2,1.05,1.5,this.mat.cream,0,1.35,-.15);
    for(const z of [-1.25,1.25]){const axle=this._cyl(g,.4,1.86,this.mat.tyre,0,.43,z,10);axle.rotation.z=Math.PI/2;}
    this._rememberMaterials(g);return g;
  }
  _makeFlakCar(){
    // stand-in while the model loads: flat wagon with an armoured wall and a gun in the middle
    const g=new THREE.Group();this._box(g,2.8,.5,11.4,this.mat.rust,0,1.0,0);
    this._box(g,.2,1.2,11.2,this.mat.olive,-1.35,1.85,0);this._box(g,.2,1.2,11.2,this.mat.olive,1.35,1.85,0);
    this._box(g,1.0,.9,1.4,this.mat.dark,0,2.0,0);
    for(const x of [-.25,.25])for(const y of [2.2,2.55]){const barrel=this._cyl(g,.05,1.6,this.mat.dark,x,y,.9,6);barrel.rotation.x=Math.PI/2;}
    this._rememberMaterials(g);return g;
  }
  _makeTrain(){
    const g=new THREE.Group();
    const boiler=this._cyl(g,1.25,6.2,this.mat.dark,0,2.05,4.2,12);boiler.rotation.x=Math.PI/2;
    this._box(g,3.0,3.4,3.2,this.mat.steel,0,2.1,.2);
    this._cyl(g,.72,2.0,this.mat.dark,0,4.3,5.3,10);
    for(let i=0;i<4;i++)this._box(g,3.0,2.5,8.5,i%2?this.mat.rust:this.mat.wood,0,1.65,-6.3-i*9.2);
    for(const z of [5,2,-6,-10,-15,-19,-24,-28,-33]){const axle=this._cyl(g,.72,3.3,this.mat.tyre,0,.75,z,10);axle.rotation.z=Math.PI/2;}
    this._rememberMaterials(g);return g;
  }
  _makeFerry(){
    const g=new THREE.Group();this._box(g,8.5,1.6,24,this.mat.riverHull,0,.8,0);
    this._box(g,8.0,.45,21,this.mat.deck,0,1.75,0);
    this._box(g,5.2,3.3,5.5,this.mat.cream,0,3.45,-3.5);
    this._cyl(g,.45,4.2,this.mat.dark,1.5,5.2,-3.8,8);
    this._rememberMaterials(g);return g;
  }

  _trafficRouteSafe(route){
    const fields=this.landmarks.airfields||[this.landmarks.field||[787,18088],[23600,25725]];
    for(let i=1;i<route.points.length;i++)for(const [x,z] of fields){
      const a=route.points[i-1],b=route.points[i];
      if(Math.max(a[0],b[0])>x-580&&Math.min(a[0],b[0])<x+580&&
        Math.max(a[1],b[1])>z-105&&Math.min(a[1],b[1])<z+105)return false;
    }
    return true;
  }
  _sampleEntity(e){
    const p=this._sample(e.route,e.phase);
    if(e.meta.ambient){p.x+=Math.cos(p.yaw)*1.1;p.z-=Math.sin(p.yaw)*1.1;}
    return p;
  }
  _addEntity(kind,visual,route,speed,phase,meta={}){
    if(kind!=='wagon'){
      const source=visual;visual=WorldVehicles.mergeStaticByMaterial(source);
      const discarded=new Set();source.traverse(o=>{if(o.geometry)discarded.add(o.geometry);});
      for(const geo of discarded)geo.dispose();this._rememberMaterials(visual);
    }
    const model=new THREE.Group();model.name='living-'+kind;model.rotation.order='YXZ';visual.name='living-'+kind+'-fallback';model.add(visual);this.group.add(model);
    const radius=(kind==='train'||kind==='flakcar')?4800:((kind==='civil'||kind==='wagon')?5200:3600);
    const e={kind,model,visual,fallbackVisual:visual,route,speed,phase,initialPhase:phase,alive:true,meta,last:{x:0,z:0},visibleRadius:radius};
    e.last=this._sampleEntity(e);this._placeEntity(e,e.last);
    model.userData.livingEntity=e;this.entities.push(e);return e;
  }
  _buildTraffic(){
    for(let r=0;r<Math.min(3,this.routes.road.length);r++)for(let i=0;i<4;i++)
      this._addEntity('truck',this._makeTruck(),this.routes.road[r],8.2+r*.7,140+i*31+r*173,
        {convoy:r,vehicleModel:LivingWorld.GERMAN_CONVOYS[r][i]});
    if(this.routes.rail[0]){
      const train=this._addEntity('train',this._makeTrain(),this.routes.rail[0],17,260,{train:0});
      // the Flakvierling wagon is its own entity, coupled to the train: same route and speed, kept FLAKCAR_OFFSET behind it
      const car=this._addEntity('flakcar',this._makeFlakCar(),this.routes.rail[0],17,260-LivingWorld.FLAKCAR_OFFSET,{train:0,coupled:true});
      car.coupledTo=train;
    }
    if(this.routes.water[0])for(let i=0;i<2;i++)this._addEntity('ferry',this._makeFerry(),this.routes.water[0],5.2,220+i*this.routes.water[0].length*.48,{ferry:i});
    for(let r=0;r<this.routes.ambient.length;r++)for(let i=0;i<3;i++){
      const route=this.routes.ambient[r],car=i===0,model=car?this._makeCivilCar():this._makeWagon();
      model.scale.setScalar(1.22);
      const phase=route.length*(.12+i*.31)+(r%2?route.length:0);
      this._addEntity(car?'civil':'wagon',model,route,car?6.5+(r%4)*.3:2.7+(r%5)*.2,phase,{ambient:true});
    }
  }

  _buildDockTraffic(){
    const river=this.routes.water[0],ferry=this.entities.find(e=>e.kind==='ferry');
    if(!river||!ferry)return;
    const candidates=[];
    for(const route of this._collectLines('roads',45)){
      if(!this._trafficRouteSafe(route))continue;
      for(const d of route.cumulative){
        if(d<18||d>route.length-16)continue;
        const p=this._sample(route,d);
        const shore=river.points.findIndex(([x,z])=>Math.hypot(p.x-x,p.z-z)<82);
        if(shore<0||this._pointOnWater(p.x,p.z))continue;
        const [x,z]=river.points[shore],distance=Math.hypot(p.x-x,p.z-z);
        if(distance<32)continue;
        if([-13,-5,5,13].some(offset=>{
          const check=this._sample(route,d+offset);
          return this._pointOnWater(check.x,check.z);
        }))continue;
        const ahead=this._sample(route,d+10),behind=this._sample(route,d-10);
        const toward=Math.hypot(ahead.x-x,ahead.z-z)<Math.hypot(behind.x-x,behind.z-z);
        candidates.push({route,d,toward,score:Math.abs(distance-47)+Math.abs(river.cumulative[shore]-river.length*.52)*.05});
      }
    }
    candidates.sort((a,b)=>a.score-b.score);
    const landing=candidates[0];
    if(!landing)return;
    const {route,d,toward}=landing;
    const start=toward?d-11:2*route.length-d-11;
    const queue=this._addEntity('dockTruck',this._makeTruck(),route,2.8,start,{dock:true});
    queue.visibleRadius=680;
  }

  // Replace temporary low-poly silhouettes without replacing the stable entity
  // wrapper referenced by mission targets, the HUD and the minimap. Repository
  // GLBs share geometry/material resources across all clones.
  installVehicleModels(templates){
    this._vehicleTemplates=templates;
    let replaced=0;
    for(const [index,e] of this.entities.entries()){
      const base=e.kind==='dockTruck'?'blitz':e.kind==='truck'?e.meta.vehicleModel:(e.kind==='ferry'?'merchant':
        (e.kind==='train'?'train':(e.kind==='flakcar'?'flakwagen':(e.kind==='civil'?'civilCar':(e.kind==='wagon'?'horse':null)))));
      const alternate=index%2===0&&({tiger:'tigerGrey',civilCar:'civilCarCream'})[base];
      // Build 332: ambient traffic of eight kinds (the rows of Instinct's vehicles join the older models)
      const row=e.meta.ambient&&LivingWorld.AMBIENT[e.kind],pick=row&&row[Math.floor(index/3)%row.length];
      const source=pick&&templates?.has(pick)?pick:alternate&&templates?.has(alternate)?alternate:base;
      const template=source&&templates?.get(source);
      if(!template||e.visual.userData.sourceModel===source)continue;
      let visual;
      if(source==='horse'){
        const cart=templates.has('weinwagen')&&index%2?templates.get('weinwagen').clone(true):e.visual;visual=new THREE.Group();visual.name='living-horse-cart-model';
        e.model.remove(e.visual);visual.add(cart);
        const horse=THREE.SkeletonUtils.clone(template);horse.name='living-horse';horse.position.z=3.05;visual.add(horse);
        const clips=template.animations||[],walk=clips.find(c=>c.name==='Walk')||clips.find(c=>/Walk$/.test(c.name));
        if(walk){e.mixer=new THREE.AnimationMixer(horse);e.mixer.clipAction(walk).play();}
      }else visual=template.clone(true);
      visual.userData.sourceModel=source;
      if(source==='merchant')visual.scale.y=.55;
      this._rememberMaterials(visual);
      e.model.remove(e.visual);e.visual=visual;e.model.add(visual);replaced++;
    }
    return replaced;
  }

  _sample(route,distance){
    const L=route.length;if(!L)return {x:0,z:0,yaw:0};
    let d=((distance%(2*L))+2*L)%(2*L),reverse=d>L;if(reverse)d=2*L-d;
    let lo=0,hi=route.cumulative.length-1;
    while(lo+1<hi){const mid=(lo+hi)>>1;if(route.cumulative[mid]<=d)lo=mid;else hi=mid;}
    const a=route.points[lo],b=route.points[Math.min(lo+1,route.points.length-1)];
    const seg=Math.max(.001,route.cumulative[Math.min(lo+1,route.cumulative.length-1)]-route.cumulative[lo]);
    const t=Math.max(0,Math.min(1,(d-route.cumulative[lo])/seg));
    const dx=b[0]-a[0],dz=b[1]-a[1];
    return {x:a[0]+dx*t,z:a[1]+dz*t,yaw:Math.atan2(reverse?-dx:dx,reverse?-dz:dz)};
  }
  _groundEntity(e,p){
    const water=e.kind==='ferry';
    return this.terrain.getRenderedHeight(p.x,p.z)+(water?1.15:.18);
  }
  // Build 246: the wheel base of an entity in model space (visible meshes only: the delivered vehicles' hidden wreck must not widen it).
  _footprint(e){
    if(e.footFor===e.visual&&e.foot)return e.foot;
    const m=e.model;m.updateMatrixWorld(true);
    const inv=new THREE.Matrix4().copy(m.matrixWorld).invert(),box=new THREE.Box3(),c=new THREE.Vector3();
    e.visual.traverse(o=>{
      if(!o.isMesh||!o.geometry)return;
      for(let a=o;a&&a!==m;a=a.parent)if(!a.visible||a.scale.x===0)return;
      if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
      const b=o.geometry.boundingBox;
      for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z])box.expandByPoint(c.set(x,y,z).applyMatrix4(o.matrixWorld).applyMatrix4(inv));
    });
    const L=box.isEmpty()?3:box.max.z-box.min.z,W=box.isEmpty()?1.8:box.max.x-box.min.x;
    e.foot={hl:Math.max(1,L*.4),hw:Math.max(.6,W*.4),cz:box.isEmpty()?0:(box.max.z+box.min.z)/2};e.footFor=e.visual;
    return e.foot;
  }
  // Build 246: put an entity ON the surface it drives on (road / rail ribbon above the terrain mesh) and lean it with the slope under its four
  // wheel positions, so neither end digs into a hillside. Ferries keep their water level. `dt` smooths the lean (triangle edges of the terrain
  // mesh would otherwise snap it); without `dt` the pose is set exactly.
  _placeEntity(e,p,dt){
    const m=e.model;
    if(e.kind==='ferry'){m.position.set(p.x,this._groundEntity(e,p),p.z);m.rotation.y=p.yaw;return;}
    const f=this._footprint(e),lift=(e.kind==='train'||e.kind==='flakcar')?LivingWorld.RAIL_LIFT:LivingWorld.ROAD_LIFT;
    const fx=Math.sin(p.yaw),fz=Math.cos(p.yaw),rx=Math.cos(p.yaw),rz=-Math.sin(p.yaw);   // forward and right (+X) in the world plane
    const cx=p.x+fx*f.cz,cz=p.z+fz*f.cz,h=(x,z)=>this.terrain.getRenderedHeight(x,z)+lift;
    const hF=h(cx+fx*f.hl,cz+fz*f.hl),hR=h(cx-fx*f.hl,cz-fz*f.hl),hP=h(cx+rx*f.hw,cz+rz*f.hw),hN=h(cx-rx*f.hw,cz-rz*f.hw);
    const slopeZ=(hF-hR)/(2*f.hl),slopeX=(hP-hN)/(2*f.hw);
    const y=(hF+hR+hP+hN)/4-slopeZ*f.cz+.03;
    const pitch=-Math.atan(slopeZ),roll=Math.atan(slopeX);
    if(dt&&e.pitch!==undefined){const k=Math.min(1,dt*8);e.pitch+=(pitch-e.pitch)*k;e.roll+=(roll-e.roll)*k;}else{e.pitch=pitch;e.roll=roll;}
    m.position.set(p.x,y,p.z);m.rotation.set(e.pitch,p.yaw,e.roll);
  }
  // Build 246: the static rural details (poles, wires, hedges, orchards, haystacks, cattle, farm yards) were placed once at the terrain level of
  // the moment (a far tile starts coarse); when the tile refined later, poles stood up to 55 m above or below the ground. They now follow the
  // rendered terrain whenever any tile changed (checked twice a second).
  _terrainSignature(){
    const tiles=this.terrain&&this.terrain.tiles;if(!tiles||typeof tiles.values!=='function')return 0;
    let sig=0;for(const t of tiles.values())sig+=(t.surfaceRevision||0)*7+(t._renderSeg||0)+(t.morphing?1e6:0);
    return sig;
  }
  _groundOf(o){
    const gh=(x,z)=>this.terrain.getRenderedHeight(x,z);
    if(o.yard)return Math.max(...[[-4,-4],[4,-4],[4,4],[-4,4]].map(([dx,dz])=>gh(o.yx+dx,o.yz+dz)));
    return gh(o.x,o.z);
  }
  _regroundDetails(){
    const done=new Set();
    for(const g of this._groundGroups){
      const m=new THREE.Matrix4(),q=new THREE.Quaternion(),p=new THREE.Vector3(),s=new THREE.Vector3();
      g.items.forEach((o,i)=>{if(!done.has(o)){o.y=this._groundOf(o);done.add(o);}g.transform(o,p,q,s);m.compose(p,q,s);g.mesh.setMatrixAt(i,m);});
      g.mesh.instanceMatrix.needsUpdate=true;
    }
    if(this._wires){const pos=this._wires.mesh.geometry.attributes.position,arr=this._wireSegments(this._wires.poles);
      if(arr.length===pos.array.length){pos.array.set(arr);pos.needsUpdate=true;}}
  }
  update(dt,focusX,focusZ,emitSmoke=null,altitude=null){
    this.rhineVillage?.update(dt,focusX,focusZ,altitude);
    // Wider coverage without drawing all cloned cars/horses at once.
    const nearby=this.entities.filter(e=>e.meta.ambient)
      .sort((a,b)=>Math.hypot(a.last.x-focusX,a.last.z-focusZ)-Math.hypot(b.last.x-focusX,b.last.z-focusZ));
    const visibleAmbient=new Set(nearby.slice(0,12));
    for(const e of this.entities){
      e.alertT=Math.max(0,(e.alertT||0)-dt);
      // the Flakvierling wagon follows its locomotive: same phase minus the coupling offset; a stopped (destroyed) train holds it too
      if(e.coupledTo&&e.alive)e.phase=e.coupledTo.phase-LivingWorld.FLAKCAR_OFFSET;
      // Threatened columns stop, then disperse ALONG their mapped road.
      const multiplier=e.alertT>5?0:e.alertT>0?(e.meta.vehicleModel==='m16'?.45:1.55):1;
      if(e.alive&&!e.coupledTo){
        if(e.meta.dock)e.phase=Math.min(e.initialPhase+11,e.phase+dt*e.speed);
        else if(e.kind==='train'&&this.trainStart>0){
          if(Math.hypot(e.last.x-focusX,e.last.z-focusZ)<1150)this.trainStart=Math.max(0,this.trainStart-dt);
          const traction=Math.max(0,1-this.trainStart/6);
          e.phase+=dt*e.speed*traction;
        }else e.phase+=dt*e.speed*multiplier;
      }
      if(e.alive||!Number.isFinite(e.last.x))e.last=this._sampleEntity(e);
      const p=e.last,near=Math.hypot(p.x-focusX,p.z-focusZ)<e.visibleRadius&&(!e.meta.ambient||visibleAmbient.has(e));
      e.model.visible=near;
      if(e.kind==='ferry'&&e.alive&&near)this.landmarks.wakes?.track(e,e.last,{x:Math.sin(p.yaw),z:Math.cos(p.yaw)},35,7,e.speed*multiplier,dt);
      if(near&&e.alive){this._placeEntity(e,p,dt);if(e.mixer)e.mixer.update(dt);}
    }
    this._groundClock-=dt;
    if(this._groundClock<=0){
      this._groundClock=.5;const sig=this._terrainSignature();
      if(sig!==this._groundSig){this._groundSig=sig;this._regroundDetails();}
    }
    this._smokeClock-=dt;
    if(emitSmoke&&this._smokeClock<=0){
      this._smokeClock=.42;
      let emissions=0;
      for(const s of this.smokeSources){
        if(Math.hypot(s.x-focusX,s.z-focusZ)>2600)continue;
        s.tick=(s.tick+1)%s.every;if(s.tick)continue;
        if(emissions++>=4)break;
        emitSmoke({x:s.x+(osmHash(s.x,s.tick,211)-.5)*5,y:s.y,z:s.z,color:s.color,scale:s.scale});
      }
    }
  }

  resetForMission(id){
    this._mission=id;
    this.trainStart=(id==='free'||id==='circ')&&this.rhineVillage?10:0;
    this.rhineVillage?.reset();
    let convoyIndex=0;
    for(const e of this.entities){
      if(e.kind==='truck'&&e.meta.convoy===0){
        const allied=['stuka','jabo','jetambush','jetjabo','jetstrike','jetboxes'].includes(id);
        const index=convoyIndex++;
        e.meta.vehicleModel=allied?(index<2?'sherman':'m16'):LivingWorld.GERMAN_CONVOYS[0][index];
        if(e.visual.userData.sourceModel!==e.meta.vehicleModel){
          const visual=allied?(e.meta.vehicleModel==='sherman'?(e.alliedSherman??=this._makeSherman()):
            (e.alliedM16??=this._makeM16())):e.fallbackVisual;
          e.model.remove(e.visual);e.visual=visual;e.model.add(visual);
        }
      }
      e.alive=true;e.alertT=0;e.phase=e.coupledTo?e.coupledTo.initialPhase-LivingWorld.FLAKCAR_OFFSET:e.initialPhase;e.last=this._sampleEntity(e);e.model.rotation.z=0;
      LivingWorld.showIntact(e.visual);
      e.pitch=e.roll=0;this._placeEntity(e,e.last);
      e.model.traverse(o=>{if(o.isMesh&&o.userData.baseMaterial)o.material=o.userData.baseMaterial;});
    }
    if(this._vehicleTemplates)this.installVehicleModels(this._vehicleTemplates);
  }
  missionTargets(id){
    if(id==='convoy')return this.entities.filter(e=>e.kind==='truck'&&e.meta.convoy===0);
    if(id==='train')return this.entities.filter(e=>e.kind==='train').slice(0,1);
    if(id==='ferry')return this.entities.filter(e=>e.kind==='ferry').slice(0,1);
    return [];
  }
  static showWreck(visual){
    const intact=visual.getObjectByName('IntactMerged'),wreck=visual.getObjectByName('Wreck');
    if(!intact||!wreck)return false;
    intact.visible=false;wreck.visible=true;return true;
  }
  static showIntact(visual){
    const intact=visual.getObjectByName('IntactMerged'),wreck=visual.getObjectByName('Wreck');
    if(intact&&wreck){intact.visible=true;wreck.visible=false;}
  }
  destroyEntity(e){
    if(!e||!e.alive)return;e.alive=false;
    // delivered vehicles carry their own wreck: swap it in (no darkening, no tilt)
    if(LivingWorld.showWreck(e.visual))return;
    e.model.traverse(o=>{if(o.isMesh){
      const darken=m=>{const copy=m.clone();copy.color.multiplyScalar(.28);return copy;};
      o.material=Array.isArray(o.material)?o.material.map(darken):darken(o.material);
    }});
    e.model.rotation.z=e.kind==='ferry'?.12:(e.kind==='train'?-.08:.18);
    e.model.position.y-=e.kind==='ferry'?.55:.35;
  }
  alertConvoy(entity){
    if(!entity||entity.kind!=='truck')return false;
    for(const e of this.entities)if(e.alive&&e.kind==='truck'&&e.meta.convoy===entity.meta.convoy)e.alertT=12;
    return true;
  }

  _buildingClear(data,ox,oz,x,z,r){
    for(const b of data.buildings||[]){
      const dx=x-(ox+b.x),dz=z-(oz+b.z),c=Math.cos(b.rotY),s=Math.sin(b.rotY);
      if(Math.abs(dx*c-dz*s)<b.w/2+r&&Math.abs(dx*s+dz*c)<b.d/2+r)return false;
    }
    return true;
  }
  _fieldPlacements(limit){
    const out=[];
    for(const [key,data] of this.osm.sourceTiles){
      const [tx,tz]=key.split(',').map(Number),ox=tx*this.osm.tileSize,oz=tz*this.osm.tileSize;
      for(const local of data.farmland||[]){
        if(out.length>=limit)break;
        const ring=cleanPolygonRing(local.map(([x,z])=>[ox+x,oz+z]));if(ring.length<3)continue;
        const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs);
        if((maxX-minX)*(maxZ-minZ)<900)continue;
        for(let a=0;a<5;a++){
          const x=minX+(maxX-minX)*(.16+.68*osmHash(minX+a,maxZ,201));
          const z=minZ+(maxZ-minZ)*(.16+.68*osmHash(maxX,minZ+a,202));
          if(!pointInPolygon(x,z,ring)||this._pointOnWater(x,z)||!this._buildingClear(data,ox,oz,x,z,12))continue;
          out.push({x,z,y:this.terrain.getRenderedHeight(x,z),rot:osmHash(x,z,203)*Math.PI*2,scale:.75+osmHash(x,z,204)*.55});break;
        }
      }
      if(out.length>=limit)break;
    }
    return out;
  }
  _hedgePlacements(limit){
    const out=[];
    for(const [key,data] of this.osm.sourceTiles){
      const [tx,tz]=key.split(',').map(Number),ox=tx*this.osm.tileSize,oz=tz*this.osm.tileSize;
      for(const ring of data.farmland||[])for(let i=1;i<ring.length;i++){
        if(out.length>=limit)return out;
        const a=ring[i-1],b=ring[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<55||osmHash(ox+a[0],oz+a[1],205)>.22)continue;
        const steps=Math.min(4,Math.floor(len/42));
        for(let j=1;j<=steps&&out.length<limit;j++){
          const t=j/(steps+1),x=ox+a[0]+(b[0]-a[0])*t,z=oz+a[1]+(b[1]-a[1])*t;
          if(this._pointOnWater(x,z)||!this._buildingClear(data,ox,oz,x,z,7))continue;
          out.push({x,z,y:this.terrain.getRenderedHeight(x,z),rot:Math.atan2(b[0]-a[0],b[1]-a[1]),scale:.75+osmHash(x,z,206)*.55});
        }
      }
    }
    return out;
  }
  _polePlacements(limit){
    const out=[],seen=new Set();
    const preferred=this.routes.road.concat(this._collectLines('roads',1100).sort((a,b)=>b.length-a.length));
    let routeId=0;
    for(const route of preferred){
      const routeKey=Math.round(route.mid[0]/50)+','+Math.round(route.mid[1]/50);if(seen.has(routeKey))continue;seen.add(routeKey);
      if(out.length>=limit)break;
      for(let d=70;d<route.length-60&&out.length<limit;d+=105){
        const p=this._sample(route,d),side=routeId%2?1:-1,x=p.x+Math.cos(p.yaw)*9*side,z=p.z-Math.sin(p.yaw)*9*side;
        if(this._pointOnWater(x,z))continue;
        // Poles and their suspended wires cannot cross either runway. Gaps
        // wider than the wire-link limit below also disconnect the span.
        const fields=this.landmarks.airfields||[this.landmarks.field];
        if(fields.some(f=>f&&Math.abs(x-f[0])<580&&Math.abs(z-f[1])<105))continue;
        out.push({x,z,y:this.terrain.getRenderedHeight(x,z),rot:p.yaw,scale:1+osmHash(x,z,207)*.16,routeId,d});
      }
      routeId++;
    }
    return out;
  }
  _instances(name,geometry,material,items,transform){
    if(!items.length)return null;
    const mesh=new THREE.InstancedMesh(geometry,material,items.length);mesh.name=name;
    // Instances span the whole 28x32km region. The mesh object's own transform
    // remains at the origin, so a unit-geometry frustum test would incorrectly
    // hide every distant instance at once. Eight bounded draw calls are cheaper
    // and correct; moving entity groups retain normal per-object culling.
    mesh.frustumCulled=false;
    const m=new THREE.Matrix4(),q=new THREE.Quaternion(),p=new THREE.Vector3(),s=new THREE.Vector3();
    items.forEach((item,i)=>{transform(item,p,q,s);m.compose(p,q,s);mesh.setMatrixAt(i,m);});
    mesh.instanceMatrix.needsUpdate=true;this.details.add(mesh);
    this._groundGroups.push({mesh,items,transform});   // re-grounded when the terrain under them changes (_regroundDetails)
    return mesh;
  }
  // the suspended wire links between neighbouring poles of one route (same layout as the first build; used again when the ground moves)
  _wireSegments(poles){
    const wirePoints=[],byRoute=new Map();for(const o of poles){if(!byRoute.has(o.routeId))byRoute.set(o.routeId,[]);byRoute.get(o.routeId).push(o);}
    for(const list of byRoute.values())for(let i=1;i<list.length;i++){
      const a=list[i-1],b=list[i];if(Math.hypot(a.x-b.x,a.z-b.z)>155)continue;
      for(const offset of this._wireArms.at){
        const h=this._wireArms.y,ax=a.x+Math.cos(a.rot)*offset*a.scale,az=a.z-Math.sin(a.rot)*offset*a.scale,ay=a.y+h*a.scale;
        const bx=b.x+Math.cos(b.rot)*offset*b.scale,bz=b.z-Math.sin(b.rot)*offset*b.scale,by=b.y+h*b.scale;
        const mx=(ax+bx)/2,mz=(az+bz)/2,my=(ay+by)/2-1.05;
        wirePoints.push(ax,ay,az,mx,my,mz,mx,my,mz,bx,by,bz);
      }
    }
    return wirePoints;
  }
  _buildRuralDetails(){
    const fields=this._fieldPlacements(230),hedges=this._hedgePlacements(420),poles=this._polePlacements(180);
    const orchards=fields.filter((_,i)=>i%3===0),hay=fields.filter((_,i)=>i%5===1),cows=fields.filter((_,i)=>i%7===2).slice(0,36);
    const up=new THREE.Vector3(0,1,0),basic=(y,scaleY=1)=>(o,p,q,s)=>{p.set(o.x,o.y+y*o.scale,o.z);q.setFromAxisAngle(up,o.rot);s.set(o.scale,o.scale*scaleY,o.scale);};
    this._instances('ruralHedges',new THREE.DodecahedronGeometry(2.4,0),this.mat.hedge,hedges,basic(1.35,.72));
    this._instances('orchardTrunks',new THREE.CylinderGeometry(.26,.36,4.2,6),this.mat.trunk,orchards,basic(2.1,1));
    this._instances('orchardCrowns',new THREE.DodecahedronGeometry(2.3,0),this.mat.leaf,orchards,basic(5.0,.82));
    this._instances('haystacks',new THREE.ConeGeometry(1.7,3.2,8),this.mat.hay,hay,basic(1.6,1));
    this._instances('telegraphPoles',new THREE.CylinderGeometry(.25,.34,11.5,7),this.mat.wood,poles,basic(5.75,1));
    this._instances('telegraphCrossbars',new THREE.BoxGeometry(6.4,.34,.34),this.mat.dark,poles,(o,p,q,s)=>{p.set(o.x,o.y+10.7*o.scale,o.z);q.setFromAxisAngle(up,o.rot);s.set(o.scale,o.scale,o.scale);});
    const insulators=[];for(const o of poles)for(const offset of [-2.35,0,2.35])insulators.push({...o,offset});
    this._instances('telegraphInsulators',new THREE.CylinderGeometry(.15,.22,.48,7),this.mat.ceramic,insulators,(o,p,q,s)=>{
      p.set(o.x+Math.cos(o.rot)*o.offset*o.scale,o.y+11.05*o.scale,o.z-Math.sin(o.rot)*o.offset*o.scale);
      q.setFromAxisAngle(up,o.rot);s.set(o.scale,o.scale,o.scale);
    });
    if(poles.length){
      const arr=this._wireSegments(poles);
      if(arr.length){
        const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));
        const wires=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x33352f,transparent:true,opacity:.78,depthWrite:false}));
        wires.name='telegraphWires';wires.frustumCulled=false;this.details.add(wires);this._wires={mesh:wires,poles};
      }
    }
    this._instances('cattleBodies',new THREE.DodecahedronGeometry(1,0),this.mat.cow,cows,(o,p,q,s)=>{p.set(o.x,o.y+1.25,o.z);q.setFromAxisAngle(up,o.rot);s.set(1.5*o.scale,.75*o.scale,.68*o.scale);});
    this._instances('cattleHeads',new THREE.BoxGeometry(1,1,1),this.mat.dark,cows,(o,p,q,s)=>{p.set(o.x+Math.sin(o.rot)*1.35,o.y+1.35,o.z+Math.cos(o.rot)*1.35);q.setFromAxisAngle(up,o.rot);s.set(.62*o.scale,.58*o.scale,.62*o.scale);});
    this.detailCounts={fields:fields.length,hedges:hedges.length,poles:poles.length,orchards:orchards.length,hay:hay.length,cows:cows.length,buckets:this.details.children.length};
  }
  // Build 332: modelled poles, hedges and orchard trees (props.js) take the place of the simple instanced shapes, on the same
  // spots. The old shapes stay in the scene, hidden, so that a missing pack changes nothing.
  useProps(field){
    const list=name=>{const g=this._groundGroups.find(g=>g.mesh.name===name);return g?(g.mesh.visible=false,g.items):[];};
    const S=1.62;   // the delivered pole is 6.9 m high; a trunk line along a road stands 11 m
    const poles=list('telegraphPoles');for(const o of poles)field.add('requisite_leitungsmast',{x:o.x,z:o.z,rot:o.rot,s:S*o.scale});
    list('telegraphCrossbars');list('telegraphInsulators');
    for(const o of list('ruralHedges'))for(const k of [-1,0,1])field.add('hecke',{x:o.x+Math.sin(o.rot)*k*2.7,z:o.z+Math.cos(o.rot)*k*2.7,rot:o.rot+1.57+(k?0:3.14),s:1.15*o.scale+.25,y:-.05});
    for(const o of list('orchardTrunks'))field.add('eiche',{x:o.x,z:o.z,rot:o.rot,s:.62*o.scale,y:-.03});list('orchardCrowns');
    if(this._wires){
      this._wireArms={at:[-.92*S,-.4*S,.4*S,.92*S],y:6.7*S};const mesh=this._wires.mesh;mesh.geometry.dispose();
      mesh.geometry=new THREE.BufferGeometry();mesh.geometry.setAttribute('position',new THREE.Float32BufferAttribute(this._wireSegments(this._wires.poles),3));
    }
    return poles.length;
  }
  _buildVillageDetails(){
    const yards=[],fields=(this.landmarks.airfields||[this.landmarks.field,this.landmarks.germanField]).filter(Boolean);
    for(const [key,data] of [...this.osm.sourceTiles].sort(([a],[b])=>a.localeCompare(b))){
      const [tx,tz]=key.split(',').map(Number),ox=tx*this.osm.tileSize,oz=tz*this.osm.tileSize;
      const index=this.osm._buildForestExclusion(data,ox,oz);let tileCount=0;
      for(const b of data.buildings||[]){
        if(yards.length>=80||tileCount>=2)break;
        if(b.w*b.d<130||b.w*b.d>1400||osmHash(ox+b.x,oz+b.z,241)<.65)continue;
        const c=Math.cos(b.rotY),ss=Math.sin(b.rotY),side=osmHash(b.x,b.z,242)>.5?1:-1;
        const x=ox+b.x+side*c*(b.w/2+14),z=oz+b.z-side*ss*(b.w/2+14);
        if(x<8||z<8||x>27992||z>31992||fields.some(f=>Math.abs(x-f[0])<620&&Math.abs(z-f[1])<380))continue;
        if([[0,0],[-4,-4],[4,-4],[4,4],[-4,4]].some(([dx,dz])=>this.osm._treeExcluded(x+dx,z+dz,index)))continue;
        if((data.forests||[]).some(ring=>pointInPolygon(x-ox,z-oz,ring)))continue;
        const heights=[[-4,-4],[4,-4],[4,4],[-4,4]].map(([dx,dz])=>this.terrain.getRenderedHeight(x+dx,z+dz));
        if(Math.max(...heights)-Math.min(...heights)>1.8)continue;
        yards.push({x,z,y:Math.max(...heights),rot:b.rotY,scale:1,yard:true,yx:x,yz:z});tileCount++;
      }
    }
    const up=new THREE.Vector3(0,1,0),fences=[],posts=[],crates=[],rubble=[],wells=[];
    for(const [i,o] of yards.entries()){
      const c=Math.cos(o.rot),ss=Math.sin(o.rot),place=(lx,lz)=>({...o,x:o.x+lx*c+lz*ss,z:o.z-lx*ss+lz*c});
      for(const y of [.55,1.15])fences.push({...place(0,-3.5),dy:y});
      for(const lx of [-3,0,3])posts.push(place(lx,-3.5));
      if(i%3===0)wells.push(place(-1.7,1));
      else if(i%3===1)for(const [x,z] of [[-1,1],[.5,1.2],[.2,-.1]])crates.push(place(x,z));
      else for(let j=0;j<4;j++)rubble.push({...place((osmHash(i,j,243)-.5)*4,(osmHash(j,i,244)-.5)*3),scale:.5+osmHash(i,j,245)});
    }
    const old=this.details.children.length;
    this._instances('villageFenceRails',new THREE.BoxGeometry(6.4,.16,.14),this.mat.wood,fences,(o,p,q,s)=>{p.set(o.x,o.y+o.dy,o.z);q.setFromAxisAngle(up,o.rot);s.set(1,1,1);});
    this._instances('villageFencePosts',new THREE.BoxGeometry(.2,1.5,.2),this.mat.wood,posts,(o,p,q,s)=>{p.set(o.x,o.y+.68,o.z);q.setFromAxisAngle(up,o.rot);s.set(1,1,1);});
    this._instances('villageSupplyCrates',new THREE.BoxGeometry(.9,.8,.9),this.mat.hay,crates,(o,p,q,s)=>{p.set(o.x,o.y+.4,o.z);q.setFromAxisAngle(up,o.rot);s.set(1,1,1);});
    this._instances('villageRubble',new THREE.DodecahedronGeometry(.8,0),this.mat.rust,rubble,(o,p,q,s)=>{p.set(o.x,o.y+.28,o.z);q.setFromAxisAngle(up,o.rot);s.set(o.scale,.55*o.scale,.8*o.scale);});
    this._instances('villageWells',new THREE.CylinderGeometry(.7,.75,.85,10,1,true),this.mat.cream,wells,(o,p,q,s)=>{p.set(o.x,o.y+.4,o.z);q.setFromAxisAngle(up,o.rot);s.set(1,1,1);});
    this.villageDetails=new THREE.Group();this.villageDetails.name='villageDetails';this.group.add(this.villageDetails);
    for(const mesh of this.details.children.slice(old)){this.details.remove(mesh);this.villageDetails.add(mesh);}
    this.villageCounts={yards:yards.length,buckets:this.villageDetails.children.length};
  }
  _buildAtmosphere(){
    const factory=this.landmarks.factory||[13201,20490];
    const rail=this.routes.rail[0]&&this._sample(this.routes.rail[0],this.routes.rail[0].length*.62);
    this.smokeSources.push({x:factory[0],z:factory[1],y:this.landmarks.factoryTop||this.terrain.getRenderedHeight(factory[0],factory[1])+30,color:0x55514a,scale:.42,every:3,tick:0});
    const matrix=new THREE.Matrix4();let count=0;
    for(const tile of this.osm.tiles.values()){
      const chimneys=tile.farGroup?.children.find(m=>m.name==='osmBuildingChimneys');
      if(!chimneys){   // Build 331: modelled houses bring their own chimneys: smoke above the ridge of every 29th
        const homes=tile.farGroup?.children.find(m=>m.userData.houses&&/haus/.test(m.userData.houses.kind)),h=homes?.userData.houses;
        for(let i=0;h&&i<h.matrices.length/16&&count<24;i+=29,count++){const o=i*16,m=h.matrices;
          this.smokeSources.push({x:m[o+12],z:m[o+14],y:m[o+13]+m[o+5]*h.size[1]+.6,color:0x8c877a,scale:.16,every:11,tick:count%11});}
        continue;
      }
      for(let i=0;i<chimneys.count&&count<24;i++){
        if(i%29)continue;chimneys.getMatrixAt(i,matrix);const e=matrix.elements;
        this.smokeSources.push({x:e[12],z:e[14],y:e[13]+.9,color:0x8c877a,scale:.16,every:11,tick:count%11});count++;
      }
    }
    if(rail)this.smokeSources.push({x:rail.x,z:rail.z,y:this.terrain.getRenderedHeight(rail.x,rail.z)+2,color:0x423f39,scale:.34,every:5,tick:1});
  }
}
