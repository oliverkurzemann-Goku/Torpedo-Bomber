// ============================================================
//  HistoricalObjectManager — the WW2/mission layer, deliberately SEPARATE
//  from the real-world OSM layer (OSMManager.js): a bridge's or airfield's
//  wartime role (mission target, defended position) is not something
//  OpenStreetMap knows about, so it lives in its own file
//  (tools/convert_historical_tile.js — see that file's header for the exact
//  format) and its own manager, addable on top of whatever base terrain is
//  running (procedural OR real DEM/OSM — it only ever calls
//  terrainManager.getRenderedHeight(), the same terrain-following contract
//  every other content manager in this module set uses) or left off
//  entirely with zero effect on anything else. That independence is a
//  property of the SAME loadTile(tx,tz)/unloadTile(tx,tz) contract every
//  content manager here already has — proven, not just claimed, by
//  terrain_step8_independence.js: two otherwise-identical WorldStreamers,
//  one with this manager in contentManagers and one without, converge to
//  the exact same terrain tile count either way.
//
//  Deliberately visual/placement only — no mission logic (HP, destruction,
//  objective triggers) lives here. That belongs to whichever game eventually
//  wires this terrain system in (a much larger integration this prototype
//  does not attempt — see demo.html/demo-dem-osm.html's own "not wired into
//  the flight sim" notes); this class only proves WHERE historical objects
//  go and that they render correctly layered on top of the rest.
// ============================================================

class HistoricalObjectManager {
  static get BUILD(){ return 21; }
  constructor(scene, tileSize, terrainManager, baseUrl = 'data/historical/'){
    this.scene = scene;
    this.tileSize = tileSize;
    this.terrain = terrainManager;
    this.baseUrl = baseUrl;
    this.tiles = new Map();   // "tx,tz" -> THREE.Group | null

    this.runwayMat = new THREE.MeshStandardMaterial({ color: 0x555148, roughness: 1 });
    this.hangarMat = new THREE.MeshStandardMaterial({ color: 0x707868, roughness: 0.9 });
    this.flakBaseMat = new THREE.MeshStandardMaterial({ color: 0x5a5f4e, roughness: 0.9 });
    this.flakBarrelMat = new THREE.MeshStandardMaterial({ color: 0x3a3d33, roughness: 0.6, metalness: 0.3 });
    this.factoryMat = new THREE.MeshStandardMaterial({ color: 0x8a8478, roughness: 0.9 });
    this.chimneyMat = new THREE.MeshStandardMaterial({ color: 0x6b6255, roughness: 0.9 });
    this.bridgeMat = new THREE.MeshStandardMaterial({ color: 0x69625a, roughness: 0.8, metalness: 0.15 });
    this.pierMat = new THREE.MeshStandardMaterial({ color: 0x4f4a44, roughness: 0.9 });
    this.dockMat = new THREE.MeshStandardMaterial({ color: 0x5d5750, roughness: 0.9 });

    this.boxGeo = new THREE.BoxGeometry(1,1,1);
    this.cylGeo = new THREE.CylinderGeometry(1,1,1,10);
  }

  _key(tx, tz){ return tx + ',' + tz; }

  async loadTile(tx, tz){
    const key = this._key(tx, tz);
    if(this.tiles.has(key)) return;

    let data;
    try {
      const res = await fetch(`${this.baseUrl}${tx}_${tz}.json`);
      if(!res.ok){ this.tiles.set(key, null); return; }   // no historical data here — expected for most tiles
      data = await res.json();
    } catch(e){ this.tiles.set(key, null); return; }

    const ox = tx * this.tileSize, oz = tz * this.tileSize;
    const group = new THREE.Group();
    // Per-object handles, for a caller (a future real mission — see this
    // file's own header on staying visual/placement-only) that needs to
    // hook HP/hit-detection onto ONE specific flak battery or the bridge
    // deck rather than the whole tile's group. Each _build*() below now
    // returns its own small sub-group (tagged via userData) instead of
    // adding its meshes straight into the shared tile group — additive,
    // not a breaking change: `group` itself is exactly the same kind of
    // object every existing caller (the three demo pages) already reads,
    // just with one sub-group per historical object instead of 2-3 raw
    // meshes each.
    group.userData.objects = [];
    for(const a of data.airfields || []) group.userData.objects.push(this._buildAirfield(group, a, ox, oz));
    for(const f of data.flak || [])      group.userData.objects.push(this._buildFlak(group, f, ox, oz));
    for(const f of data.factories || []) group.userData.objects.push(this._buildFactory(group, f, ox, oz));
    for(const b of data.bridges || [])   group.userData.objects.push(this._buildBridge(group, b, ox, oz));
    for(const p of data.ports || [])     group.userData.objects.push(this._buildPort(group, p, ox, oz));

    this.scene.add(group);
    this.tiles.set(key, group);
  }

  unloadTile(tx, tz){
    const key = this._key(tx, tz);
    const g = this.tiles.get(key);
    if(g){
      this.scene.remove(g);
      g.traverse(o => { if(o.geometry && o.geometry !== this.boxGeo && o.geometry !== this.cylGeo) o.geometry.dispose(); });
    }
    this.tiles.delete(key);
  }

  // Replace the two low-detail cylinders with shared clones of the existing
  // 8.8cm Flak vehicle. The historical sub-group stays stable because mission
  // target handles, damage and reset logic already reference it.
  installFlakModel(template){
    if(!template)return 0;
    let replaced=0;
    for(const group of this.tiles.values()){
      if(!group||!group.userData.objects)continue;
      for(const sub of group.userData.objects){
        if(sub.userData.kind!=='flak'||sub.userData.sourceModel==='flak88')continue;
        while(sub.children.length)sub.remove(sub.children[0]);
        const visual=template.clone(true),x=sub.userData.x,z=sub.userData.z;
        const wreckOffset=Math.min(sub.userData.wreckOffset||0,sub.position.y-(sub.userData.terrainLift||0)<-.5?-1.2:0);
        const foundationY=this.terrain.getRenderedHeight(x,z);
        visual.position.set(x,foundationY,z);
        Object.assign(sub.userData,{foundationY,terrainLift:0,wreckOffset});sub.position.y=wreckOffset;
        visual.rotation.y=((Math.abs(x*17+z*31)%628)/100)-Math.PI;
        // If the fallback was destroyed before this asynchronous model arrived,
        // preserve the wreck state. Keep pristine originals for the next sortie.
        const wrecked=wreckOffset<-.5;
        visual.traverse(o=>{if(o.isMesh){
          o.userData.origMat=o.material;
          if(wrecked){
            const darken=m=>{const copy=m.clone();copy.color.multiplyScalar(.32);return copy;};
            o.material=Array.isArray(o.material)?o.material.map(darken):darken(o.material);
          }
        }});
        visual.userData.sourceModel='flak88';sub.userData.sourceModel='flak88';
        sub.add(visual);replaced++;
      }
    }
    return replaced;
  }

  // Build 331: the works as the modelled factory hall with its 35 m chimney. The group stays (targets and checkpoints
  // refer to it); its two forms replace the plain boxes: one that stands, one that lies in ruins.
  installFactory(pack){
    if(!pack?.kinds.rhine_fabrik?.wreck)return 0;
    let replaced=0;
    for(const group of this.tiles.values())for(const sub of group?.userData.objects||[]){
      const u=sub.userData;if(u.kind!=='factory'||u.forms)continue;
      while(sub.children.length)sub.remove(sub.children[0]);
      const rot=u.data.rotY||0,[w,h,d]=pack.kinds.rhine_fabrik.size,c=Math.cos(rot),s=Math.sin(rot);
      let lo=Infinity,hi=-Infinity;for(const [a,b] of [[0,0],[-1,-1],[1,-1],[1,1],[-1,1]]){const lx=a*w/2,lz=b*d/2,y=this.terrain.getRenderedHeight(u.x+lx*c+lz*s,u.z-lx*s+lz*c);lo=Math.min(lo,y);hi=Math.max(hi,y);}
      const stands=HouseModels.single(THREE,pack,'rhine_fabrik','near'),lies=HouseModels.single(THREE,pack,'rhine_fabrik','wreck',{wall:[.62,.60,.58],roof:[.55,.53,.52]});
      for(const mesh of [stands,lies]){mesh.position.set(u.x,Math.min(hi+.02,lo+1.4),u.z);mesh.rotation.y=rot;sub.add(mesh);}
      lies.visible=false;u.forms={stands,lies};u.chimney=u.foundationY+h;replaced++;
    }
    return replaced;
  }

  // Historical meshes bake world coordinates. Lift their wrapper by the change
  // in rendered terrain height when a DEM tile changes resolution or morphs.
  refresh(){
    for(const group of this.tiles.values())for(const sub of group?.userData.objects||[]){
      const u=sub.userData;if(u.foundationY===undefined)continue;
      u.terrainLift=this.terrain.getRenderedHeight(u.x,u.z)-u.foundationY;
      sub.position.y=u.terrainLift+(u.wreckOffset||0);
    }
  }

  _box(group, mat, x, y, z, w, h, d, rotY = 0){
    const m = new THREE.Mesh(this.boxGeo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    m.rotation.y = rotY;
    group.add(m);
    return m;
  }
  _cyl(group, mat, x, y, z, r, h){
    const m = new THREE.Mesh(this.cylGeo, mat);
    m.scale.set(r, h, r);
    m.position.set(x, y, z);
    group.add(m);
    return m;
  }

  _buildAirfield(group, a, ox, oz){
    const sub = new THREE.Group();
    const x = ox + a.x, z = oz + a.z;
    const y = this.terrain.getRenderedHeight(x, z) + 0.2;
    this._box(sub, this.runwayMat, x, y, z, a.length, 0.3, a.width, a.rotY);
    // a couple of hangars off to one side
    const perpX = -Math.sin(a.rotY), perpZ = Math.cos(a.rotY);
    for(let i = 0; i < 2; i++){
      const hx = x + perpX * (a.width/2 + 30) + Math.cos(a.rotY) * (i*60 - 30);
      const hz = z + perpZ * (a.width/2 + 30) + Math.sin(a.rotY) * (i*60 - 30);
      const hy = this.terrain.getRenderedHeight(hx, hz);
      this._box(sub, this.hangarMat, hx, hy+4, hz, 24, 8, 20, a.rotY);
    }
    sub.userData = { kind: 'airfield', data: a, x, z };
    group.add(sub);
    return sub;
  }

  _buildFlak(group, f, ox, oz){
    const sub = new THREE.Group();
    const x = ox + f.x, z = oz + f.z;
    const y = this.terrain.getRenderedHeight(x, z);
    this._cyl(sub, this.flakBaseMat, x, y+0.6, z, 3, 1.2);
    const barrel = this._cyl(sub, this.flakBarrelMat, x, y+1.6, z, 0.25, 3.2);
    barrel.rotation.z = Math.PI/2 * 0.55;
    sub.userData = { kind: 'flak', data: f, x, z, foundationY:y, terrainLift:0, wreckOffset:0 };
    group.add(sub);
    return sub;
  }

  _buildFactory(group, f, ox, oz){
    const sub = new THREE.Group();
    const x = ox + f.x, z = oz + f.z;
    const y = this.terrain.getRenderedHeight(x, z);
    this._box(sub, this.factoryMat, x, y+7, z, 40, 14, 26, f.rotY);
    this._box(sub, this.factoryMat, x + 26*Math.cos(f.rotY), y+5, z + 26*Math.sin(f.rotY), 18, 10, 16, f.rotY);
    this._cyl(sub, this.chimneyMat, x - 14*Math.cos(f.rotY), y+18, z - 14*Math.sin(f.rotY), 1.6, 36);
    sub.userData = { kind: 'factory', data: f, x, z, foundationY:y, terrainLift:0, wreckOffset:0 };
    group.add(sub);
    return sub;
  }

  // Ground-following deck between two points, plus simple pier supports —
  // same self-correcting +Y winding technique as WaterRoadManager.js/
  // OSMManager.js's own ribbon builders (see WaterRoadManager.js's header
  // for why a hand-derived winding guess is worth avoiding).
  _buildBridge(group, b, ox, oz){
    const sub = new THREE.Group();
    const x1 = ox+b.x1, z1 = oz+b.z1, x2 = ox+b.x2, z2 = oz+b.z2;
    const dx = x2-x1, dz = z2-z1, len = Math.hypot(dx,dz) || 1;
    const ux = dx/len, uz = dz/len, perpX = -uz*b.width/2, perpZ = ux*b.width/2;
    const y1 = this.terrain.getRenderedHeight(x1,z1), y2 = this.terrain.getRenderedHeight(x2,z2);
    const deckY = Math.max(y1,y2) + 2.0;

    const positions = [
      x1+perpX, deckY, z1+perpZ,  x1-perpX, deckY, z1-perpZ,
      x2+perpX, deckY, z2+perpZ,  x2-perpX, deckY, z2-perpZ,
    ];
    const indices = [];
    addUpwardTriHist(indices, positions, 0, 1, 2);
    addUpwardTriHist(indices, positions, 1, 3, 2);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions,3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    sub.add(new THREE.Mesh(geo, this.bridgeMat));

    for(const t of [0.2, 0.5, 0.8]){
      const px = x1+dx*t, pz = z1+dz*t;
      const py = this.terrain.getRenderedHeight(px,pz);
      this._cyl(sub, this.pierMat, px, (py+deckY)/2, pz, 1.2, deckY-py);
    }
    sub.userData = { kind: 'bridge', data: b, x: (x1+x2)/2, z: (z1+z2)/2 };
    group.add(sub);
    return sub;
  }

  _buildPort(group, p, ox, oz){
    const sub = new THREE.Group();
    const x = ox + p.x, z = oz + p.z;
    const y = this.terrain.getRenderedHeight(x, z) + 0.5;
    this._box(sub, this.dockMat, x, y, z, p.length, 1.0, 12, p.rotY);
    sub.userData = { kind: 'port', data: p, x, z };
    group.add(sub);
    return sub;
  }
}

function addUpwardTriHist(indices, positions, a, b, c){
  const pa=[positions[a*3],positions[a*3+1],positions[a*3+2]];
  const pb=[positions[b*3],positions[b*3+1],positions[b*3+2]];
  const pc=[positions[c*3],positions[c*3+1],positions[c*3+2]];
  const e1=[pb[0]-pa[0],pb[1]-pa[1],pb[2]-pa[2]];
  const e2=[pc[0]-pa[0],pc[1]-pa[1],pc[2]-pa[2]];
  const ny = e1[2]*e2[0]-e1[0]*e2[2];
  if(ny >= 0) indices.push(a,b,c);
  else indices.push(a,c,b);
}
