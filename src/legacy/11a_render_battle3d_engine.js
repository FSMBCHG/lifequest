    // =========================================================================
    // 8B. TRUE 2.5D THREE.JS WEBGL BATTLE ENGINE (Zero UI changes, Auto 2D Fallback)
    // =========================================================================
    let cameraImpulse3D = 0;
    const Battle3DEngine = (function() {
      let enabled = false;
      let failed = false;
      let renderer = null;
      let scene = null;
      let camera = null;
      let skyBgMat = null;
      let ambientLight = null;
      let hemiLight = null;
      let keyLight = null;
      let rimLight = null;
      let impactLight = null;
      let bladeLight = null;
      let moonGroup = null;
      let moonCoreMat = null;
      let moonRingMat = null;
      let horizonRailMat = null;
      let gridLines = [];
      let cityTowers = [];
      let zoneSceneGroups = [];
      let zoneAnimItems = [];
      let samuraiRig = null;
      let samuraiGearSig = '';
      let monsterGroup = null;
      let monsterKey = '';
      let monsterAnimData = null;
      const monsterPool = new Map();
      let currentMonsterPooled = false;

      function detachCurrentMonster() {
        if (!monsterGroup) return;
        if (currentMonsterPooled) {
          monsterGroup.visible = false;
        } else {
          scene.remove(monsterGroup);
          disposeObject(monsterGroup);
        }
        monsterGroup = null;
        monsterAnimData = null;
        currentMonsterPooled = false;
      }
      let bossFloorRings = null;
      let spawnBeamMesh = null;
      let trialShockRing = null;
      let trialIntroStart = 0;
      let trialIntroSlammed = false;
      let lastTrialTier = 0;
      let curTrialCamBlend = 0;
      let guardRigs = [];
      let guardSig = '';
      let lastW = 0, lastH = 0;

      let texCache = null;

      function hexColor(c, fallback = 0x22d3ee) {
        try { return new THREE.Color(c || fallback); } catch (_) { return new THREE.Color(fallback); }
      }

      function disposeObject(obj) {
        if (!obj) return;
        obj.traverse(n => {
          if (n.geometry) n.geometry.dispose();
          if (n.material) {
            if (Array.isArray(n.material)) n.material.forEach(m => m.dispose());
            else n.material.dispose();
          }
        });
      }

      function createProceduralTextures() {
        if (texCache) return texCache;
        const mkTex = (size, drawFn, repeatX = 2, repeatY = 2) => {
          const c = document.createElement('canvas');
          c.width = size; c.height = size;
          drawFn(c.getContext('2d'), size);
          const t = new THREE.CanvasTexture(c);
          t.wrapS = THREE.RepeatWrapping;
          t.wrapT = THREE.RepeatWrapping;
          t.repeat.set(repeatX, repeatY);
          return t;
        };

        // 1. Brushed Armor Panel Lines + Rivets Bump Map
        const panelBump = mkTex(128, (cx, s) => {
          cx.fillStyle = '#808080';
          cx.fillRect(0, 0, s, s);
          // Brushed metallic grain
          for (let y = 0; y < s; y += 2) {
            const v = 120 + ((y * 37) % 18);
            cx.fillStyle = `rgb(${v},${v},${v})`;
            cx.fillRect(0, y, s, 1);
          }
          // Recessed armor seam lines
          cx.strokeStyle = '#181818';
          cx.lineWidth = 3;
          cx.strokeRect(4, 4, s - 8, s - 8);
          cx.beginPath();
          cx.moveTo(0, s * 0.5); cx.lineTo(s, s * 0.5);
          cx.moveTo(s * 0.5, 0); cx.lineTo(s * 0.5, s * 0.5);
          cx.moveTo(s * 0.25, s * 0.5); cx.lineTo(s * 0.75, s);
          cx.stroke();
          // Bevel highlight edges
          cx.strokeStyle = '#d4d4d4';
          cx.lineWidth = 1;
          cx.strokeRect(6, 6, s - 12, s - 12);
          // Armor rivets
          cx.fillStyle = '#ececec';
          [[14, 14], [s - 14, 14], [14, s - 14], [s - 14, s - 14], [s * 0.5 - 10, 14], [s * 0.5 + 10, 14]].forEach(([rx, ry]) => {
            cx.beginPath(); cx.arc(rx, ry, 2.5, 0, Math.PI * 2); cx.fill();
          });
        }, 2, 2);

        // 2. Woven Carbon Fiber Bump Map (Kasa, Undersuit, Joints)
        const carbonBump = mkTex(64, (cx, s) => {
          cx.fillStyle = '#555555';
          cx.fillRect(0, 0, s, s);
          for (let y = 0; y < s; y += 8) {
            for (let x = 0; x < s; x += 8) {
              const alt = ((x + y) / 8) % 2 === 0;
              cx.fillStyle = alt ? '#a8a8a8' : '#303030';
              cx.fillRect(x + 1, y + 1, 6, 3);
              cx.fillStyle = alt ? '#303030' : '#a8a8a8';
              cx.fillRect(x + 1, y + 4, 6, 3);
            }
          }
        }, 4, 4);

        // 3. Biomech Hexagonal Scale Armor Bump Map (Dragon, Serpent, Gargoyle)
        const scaleBump = mkTex(128, (cx, s) => {
          cx.fillStyle = '#282828';
          cx.fillRect(0, 0, s, s);
          const step = 22;
          for (let row = -1; row < 8; row++) {
            for (let col = -1; col < 8; col++) {
              const ox = col * step + (row % 2 === 0 ? 0 : step * 0.5);
              const oy = row * (step * 0.78);
              const grd = cx.createRadialGradient(ox, oy - 3, 2, ox, oy, step * 0.6);
              grd.addColorStop(0, '#e0e0e0');
              grd.addColorStop(0.75, '#787878');
              grd.addColorStop(1, '#1a1a1a');
              cx.fillStyle = grd;
              cx.beginPath();
              cx.arc(ox, oy, step * 0.54, 0, Math.PI * 2);
              cx.fill();
            }
          }
        }, 2, 2);

        // 4. Wet Cyber Asphalt Floor Roughness/Bump Map
        const asphaltBump = mkTex(128, (cx, s) => {
          cx.fillStyle = '#505050';
          cx.fillRect(0, 0, s, s);
          for (let i = 0; i < 900; i++) {
            const x = (i * 73) % s;
            const y = (i * 137) % s;
            const v = 50 + ((i * 29) % 110);
            cx.fillStyle = `rgb(${v},${v},${v})`;
            cx.fillRect(x, y, 2, 2);
          }
          // Subtle wet reflective puddles (darker = smoother)
          for (let p = 0; p < 5; p++) {
            const px = (p * 37 + 19) % s;
            const py = (p * 53 + 23) % s;
            const grd = cx.createRadialGradient(px, py, 2, px, py, 24);
            grd.addColorStop(0, '#121212');
            grd.addColorStop(1, 'rgba(80,80,80,0)');
            cx.fillStyle = grd;
            cx.beginPath(); cx.arc(px, py, 24, 0, Math.PI * 2); cx.fill();
          }
        }, 12, 8);

        // 5. Soft Radial Volumetric Glow Texture (for Aura Halos, Boss Fields, Rising Energy Sparks)
        const softGlowTex = mkTex(128, (cx, s) => {
          const half = s * 0.5;
          const grd = cx.createRadialGradient(half, half, 0, half, half, half);
          grd.addColorStop(0.0, 'rgba(255,255,255,1.0)');
          grd.addColorStop(0.24, 'rgba(255,255,255,0.72)');
          grd.addColorStop(0.55, 'rgba(255,255,255,0.22)');
          grd.addColorStop(0.82, 'rgba(255,255,255,0.05)');
          grd.addColorStop(1.0, 'rgba(255,255,255,0.0)');
          cx.fillStyle = grd;
          cx.fillRect(0, 0, s, s);
        }, 1, 1);
        softGlowTex.wrapS = THREE.ClampToEdgeWrapping;
        softGlowTex.wrapT = THREE.ClampToEdgeWrapping;

        // 6. Vertical Rising Volumetric Aura Flame / Mist Texture
        const auraFlameTex = mkTex(128, (cx, s) => {
          const vGrd = cx.createLinearGradient(0, s, 0, 0);
          vGrd.addColorStop(0.0, 'rgba(255,255,255,0.0)');
          vGrd.addColorStop(0.16, 'rgba(255,255,255,0.78)');
          vGrd.addColorStop(0.52, 'rgba(255,255,255,0.28)');
          vGrd.addColorStop(0.86, 'rgba(255,255,255,0.05)');
          vGrd.addColorStop(1.0, 'rgba(255,255,255,0.0)');
          cx.fillStyle = vGrd;
          cx.fillRect(0, 0, s, s);
          // Subtle vertical plasma energy streaks
          cx.globalCompositeOperation = 'lighter';
          for (let i = 0; i < 16; i++) {
            const x = (i * 8 + ((i * 19) % 7)) % s;
            const sg = cx.createLinearGradient(0, s, 0, s * 0.15);
            sg.addColorStop(0, 'rgba(255,255,255,0.35)');
            sg.addColorStop(1, 'rgba(255,255,255,0)');
            cx.fillStyle = sg;
            cx.fillRect(x, s * 0.15, 2 + (i % 3), s * 0.85);
          }
        }, 2, 1);
        auraFlameTex.wrapS = THREE.RepeatWrapping;
        auraFlameTex.wrapT = THREE.ClampToEdgeWrapping;

        texCache = { panelBump, carbonBump, scaleBump, asphaltBump, softGlowTex, auraFlameTex };
        return texCache;
      }

      function mkGlowSprite(color, scale = 1.6, opacity = 0.55) {
        const tc = createProceduralTextures();
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({
          map: tc.softGlowTex,
          color: hexColor(color, 0x22d3ee),
          transparent: true,
          opacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        }));
        sp.scale.set(scale, scale, 1);
        return sp;
      }

      function mkAuraCylinder(rTop, rBot, height, color, opacity = 0.36) {
        const tc = createProceduralTextures();
        return new THREE.Mesh(
          new THREE.CylinderGeometry(rTop, rBot, height, 24, 1, true),
          new THREE.MeshBasicMaterial({
            map: tc.auraFlameTex,
            color: hexColor(color, 0x22d3ee),
            transparent: true,
            opacity,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
            depthWrite: false
          })
        );
      }

      // Procedural Studio-Cyber PMREM Environment Map (gives realistic specular metal reflections!)
      function buildCyberEnvMap(r) {
        try {
          const pmrem = new THREE.PMREMGenerator(r);
          const envScene = new THREE.Scene();
          envScene.background = new THREE.Color(0x091124);
          const addStrip = (col, x, y, z, w, h, d) => {
            const m = new THREE.Mesh(
              new THREE.BoxGeometry(w, h, d),
              new THREE.MeshBasicMaterial({ color: col })
            );
            m.position.set(x, y, z);
            envScene.add(m);
          };
          // Overhead cold-white studio softbox
          addStrip(0xe0f2fe, 0, 8, 2, 16, 0.5, 4);
          // Left electric cyan neon reflection strip
          addStrip(0x38bdf8, -9, 3, 3, 0.5, 6, 10);
          // Right warm crimson/amber rim reflection strip
          addStrip(0xfb7185, 9, 2.5, 2, 0.5, 5, 10);
          // Rear magenta horizon strip
          addStrip(0xc084fc, 0, 1.5, -9, 18, 2.2, 0.5);
          // Subtle golden front-top specular highlight
          addStrip(0xfef08a, -2, 6, 8, 8, 1.2, 0.5);
          const rt = pmrem.fromScene(envScene, 0.04);
          pmrem.dispose();
          return rt.texture;
        } catch (_) {
          return null;
        }
      }

      function mkArmorMat(color, emissive = 0x000000, ei = 0, metalness = 0.84, roughness = 0.24, texType = 'panel') {
        const tc = createProceduralTextures();
        const bMap = texType === 'carbon' ? tc.carbonBump : (texType === 'scale' ? tc.scaleBump : (texType === 'none' ? null : tc.panelBump));
        return new THREE.MeshStandardMaterial({
          color: hexColor(color, 0x1e293b),
          emissive: hexColor(emissive, 0x000000),
          emissiveIntensity: ei,
          metalness,
          roughness,
          bumpMap: bMap,
          bumpScale: texType === 'scale' ? 0.045 : 0.024,
          envMapIntensity: 1.55
        });
      }

      function mkChromeMat(color = '#cbd5e1', emissive = 0x000000, ei = 0) {
        return new THREE.MeshStandardMaterial({
          color: hexColor(color, 0xcbd5e1),
          emissive: hexColor(emissive, 0x000000),
          emissiveIntensity: ei,
          metalness: 0.96,
          roughness: 0.13,
          envMapIntensity: 2.1
        });
      }

      function mkClothMat(color = '#0f172a', emissive = 0x000000, ei = 0) {
        const tc = createProceduralTextures();
        return new THREE.MeshStandardMaterial({
          color: hexColor(color, 0x0f172a),
          emissive: hexColor(emissive, 0x000000),
          emissiveIntensity: ei,
          metalness: 0.12,
          roughness: 0.78,
          bumpMap: tc.carbonBump,
          bumpScale: 0.018,
          envMapIntensity: 0.6
        });
      }

      function mkGlowMat(color, opacity = 0.95) {
        return new THREE.MeshBasicMaterial({
          color: hexColor(color, 0x22d3ee),
          transparent: opacity < 1,
          opacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
      }

      // Sculpting Helper: Extruded Beveled Armor Plate / Blade / Wing
      function mkBevelPlate(pts, depth = 0.06, bevel = 0.022, mat) {
        const shape = new THREE.Shape();
        pts.forEach((p, i) => { if (i === 0) shape.moveTo(p[0], p[1]); else shape.lineTo(p[0], p[1]); });
        shape.closePath();
        const geo = new THREE.ExtrudeGeometry(shape, {
          depth,
          bevelEnabled: bevel > 0,
          bevelThickness: bevel,
          bevelSize: bevel * 0.85,
          bevelSegments: 2
        });
        geo.translate(0, 0, -depth * 0.5);
        return new THREE.Mesh(geo, mat);
      }

      // Sculpting Helper: Curved Organic/Mech Tube (Necks, Tails, Tentacles, Cables)
      function mkCurveTube(pts, radius = 0.06, segs = 14, radial = 8, mat) {
        const vecs = pts.map(p => new THREE.Vector3(p[0], p[1], p[2] || 0));
        const curve = new THREE.CatmullRomCurve3(vecs);
        return new THREE.Mesh(new THREE.TubeGeometry(curve, segs, radius, radial, false), mat);
      }

      // Sculpting Helper: Mechanical Ball Joint with Metallic Collar
      function mkJoint(r, darkMat, chromeMat) {
        const jg = new THREE.Group();
        jg.add(new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), darkMat));
        const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.95, r * 0.22, 6, 16), chromeMat);
        ring.rotation.y = Math.PI / 2;
        jg.add(ring);
        return jg;
      }

      function ensureInit(wrap, overlayCanvas) {
        if (failed || typeof THREE === 'undefined' || !wrap) return false;
        try {
          if (!renderer) {
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            renderer.outputEncoding = THREE.sRGBEncoding;
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.26;
            renderer.domElement.id = 'battle-canvas-3d';
            renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block;';

            scene = new THREE.Scene();
            scene.background = new THREE.Color('#040814');
            scene.fog = new THREE.FogExp2('#070d1f', 0.032);
            const envMap = buildCyberEnvMap(renderer);
            if (envMap) scene.environment = envMap;

            camera = new THREE.PerspectiveCamera(34, 2, 0.1, 100);
            camera.position.set(0, 2.25, 9.6);
            camera.lookAt(0.1, 1.32, 0);

            // Studio-Grade 3-Point + Rim + Dynamic Combat Lighting
            ambientLight = new THREE.AmbientLight(0x475569, 0.72);
            scene.add(ambientLight);
            hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x0f172a, 1.05);
            scene.add(hemiLight);
            keyLight = new THREE.DirectionalLight(0xf0f9ff, 1.85);
            keyLight.position.set(-4.5, 8.5, 6.5);
            scene.add(keyLight);
            const fillLight = new THREE.DirectionalLight(0x818cf8, 0.75);
            fillLight.position.set(5.5, 3.2, 4.5);
            scene.add(fillLight);
            rimLight = new THREE.PointLight(0x22d3ee, 3.8, 24);
            rimLight.position.set(0, 3.8, -4.2);
            scene.add(rimLight);
            impactLight = new THREE.PointLight(0xfde047, 0, 14);
            impactLight.position.set(1.9, 1.5, 1.4);
            scene.add(impactLight);
            bladeLight = new THREE.PointLight(0x38bdf8, 1.7, 8);
            bladeLight.position.set(-1.5, 1.4, 1.2);
            scene.add(bladeLight);

            buildArena3D();
          }

          if (renderer.domElement.parentNode !== wrap) {
            wrap.insertBefore(renderer.domElement, wrap.firstChild);
          }
          if (overlayCanvas && overlayCanvas.style.position !== 'relative') {
            overlayCanvas.style.position = 'relative';
          }
          renderer.domElement.style.display = 'block';
          enabled = true;
          return true;
        } catch (err) {
          console.warn('Battle3DEngine fallback to 2D:', err);
          failed = true;
          enabled = false;
          return false;
        }
      }

      function buildArena3D() {
        const tc = createProceduralTextures();
        // 1. Dark Wet Metallic Reflective Asphalt Floor with Procedural Puddles
        const floorGeo = new THREE.PlaneGeometry(46, 26);
        const floorMat = new THREE.MeshStandardMaterial({
          color: 0x070d1c,
          metalness: 0.86,
          roughness: 0.28,
          roughnessMap: tc.asphaltBump,
          bumpMap: tc.asphaltBump,
          bumpScale: 0.03,
          envMapIntensity: 1.5
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(0, 0, -4);
        scene.add(floor);

        // Glowing Horizon Energy Rail
        horizonRailMat = mkGlowMat('#22d3ee', 0.85);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(40, 0.055, 0.08), horizonRailMat);
        rail.position.set(0, 0.03, -3.4);
        scene.add(rail);

        // Perspective Scrolling Neon Grid Strips on Floor
        const gridMat = mkGlowMat('#22d3ee', 0.22);
        for (let z = -3.0; z <= 3.5; z += 1.3) {
          const line = new THREE.Mesh(new THREE.BoxGeometry(36, 0.012, 0.025), gridMat);
          line.position.set(0, 0.01, z);
          scene.add(line);
        }
        for (let i = -10; i <= 10; i++) {
          const vLine = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.012, 8.5), gridMat);
          vLine.position.set(i * 1.4, 0.01, 0.6);
          scene.add(vLine);
          gridLines.push({ mesh: vLine, baseX: i * 1.4 });
        }

        // 2. 3D Holographic Sliced Cyber Moon + Orbital Rings
        moonGroup = new THREE.Group();
        moonGroup.position.set(0.2, 3.85, -13.5);
        moonCoreMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false });
        const moonSphere = new THREE.Mesh(new THREE.CircleGeometry(2.35, 36), moonCoreMat);
        moonGroup.add(moonSphere);

        // Retro-cyber dark horizontal slice bars across lower moon
        const sliceMat = new THREE.MeshBasicMaterial({ color: 0x050914 });
        for (let s = 0; s < 4; s++) {
          const bar = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 0.13 + s * 0.05), sliceMat);
          bar.position.set(0, -0.35 - s * 0.42, 0.05);
          moonGroup.add(bar);
        }
        moonRingMat = mkGlowMat('#22d3ee', 0.55);
        const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.035, 8, 48), moonRingMat);
        outerRing.rotation.x = 0.22;
        moonGroup.add(outerRing);
        const innerRing = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.022, 8, 40), mkGlowMat('#e879f9', 0.42));
        innerRing.rotation.y = 0.4;
        moonGroup.add(innerRing);
        moonGroup.userData = { outerRing, innerRing };
        scene.add(moonGroup);

        // 3. Multi-Layer Detailed 3D Cyberpunk Skyline Towers (Stepped Roofs, Spires, Billboards)
        const towerBaseMat1 = mkArmorMat('#080f22', 0x000000, 0, 0.72, 0.42, 'panel');
        const towerBaseMat2 = mkArmorMat('#0f1933', 0x000000, 0, 0.78, 0.36, 'panel');
        const antennaMat = mkChromeMat('#94a3b8');
        for (let i = 0; i < 24; i++) {
          const isFar = i < 12;
          const idx = i % 12;
          const seed = (i * 73 + 29) % 100;
          const tw = (isFar ? 1.55 : 1.18) + (seed % 10) * 0.12;
          const th = (isFar ? 4.3 : 2.4) + (seed % 38) * (isFar ? 0.11 : 0.09);
          const td = 1.25 + (seed % 7) * 0.18;
          const tg = new THREE.Group();

          const body = new THREE.Mesh(new THREE.BoxGeometry(tw, th, td), i % 2 === 0 ? towerBaseMat1 : towerBaseMat2);
          body.position.y = th / 2;
          tg.add(body);

          // Stepped architectural crown + antenna spire
          const crownH = 0.38 + (seed % 5) * 0.12;
          const crown = new THREE.Mesh(new THREE.BoxGeometry(tw * 0.72, crownH, td * 0.72), i % 2 === 0 ? towerBaseMat2 : towerBaseMat1);
          crown.position.y = th + crownH * 0.5;
          tg.add(crown);
          if (seed % 2 === 0) {
            const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.038, 0.95 + (seed % 4) * 0.25, 6), antennaMat);
            spire.position.y = th + crownH + 0.5;
            tg.add(spire);
            const beacon = mkGlowSprite('#f43f5e', 0.32, 0.85);
            beacon.position.y = th + crownH + 0.98;
            tg.add(beacon);
          }

          // Glowing neon rooftop trim & vertical neon strip
          const stripCol = idx % 3 === 0 ? '#22d3ee' : (idx % 3 === 1 ? '#e879f9' : '#6366f1');
          const stripMat = mkGlowMat(stripCol, isFar ? 0.35 : 0.72);
          const roof = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.04, 0.055, td + 0.04), stripMat);
          roof.position.y = th + 0.02;
          tg.add(roof);

          const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, th * 0.65, 0.06), stripMat);
          vBar.position.set(-tw * 0.38, th * 0.56, td * 0.5 + 0.02);
          tg.add(vBar);

          // Lit horizontal window accents + protruding neon holo-billboard on near towers
          if (!isFar) {
            for (let wy = 0.6; wy < th - 0.5; wy += 0.52) {
              if ((Math.floor(wy * 10) + seed) % 3 !== 0) {
                const win = new THREE.Mesh(new THREE.BoxGeometry(tw * 0.52, 0.07, 0.04), stripMat);
                win.position.set(tw * 0.1, wy, td * 0.5 + 0.01);
                tg.add(win);
              }
            }
            if (idx % 2 === 0) {
              const sign = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.42), mkGlowMat(idx % 4 === 0 ? '#f43f5e' : '#22d3ee', 0.62));
              sign.position.set(tw * 0.56, th * 0.62, td * 0.35);
              tg.add(sign);
            }
          }

          const span = isFar ? 34 : 26;
          const startX = -span / 2 + (idx / 12) * span;
          tg.position.set(startX, 0, isFar ? (-10.8 - (seed % 3)) : (-5.4 - (seed % 2) * 1.1));
          scene.add(tg);
          cityTowers.push({ group: tg, span, speed: isFar ? 0.45 : 1.15, stripMat, idx });
        }

        // 4. Boss Volumetric Soft Aura Field (Ground Radiance Pool + Rising Energy Column + Backlit Glow)
        bossFloorRings = new THREE.Group();
        bossFloorRings.position.set(1.9, 0.03, 0);
        const bossPoolMat = new THREE.MeshBasicMaterial({ map: tc.softGlowTex, color: 0xf43f5e, transparent: true, opacity: 0.68, blending: THREE.AdditiveBlending, depthWrite: false });
        const bossPool = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), bossPoolMat);
        bossPool.rotation.x = -Math.PI / 2;
        const bossVeil = mkAuraCylinder(1.65, 1.18, 2.75, '#f43f5e', 0.34);
        bossVeil.position.y = 1.35;
        const bossBackGlow = mkGlowSprite('#fbbf24', 3.4, 0.38);
        bossBackGlow.position.set(0, 1.45, -0.35);
        bossFloorRings.add(bossPool, bossVeil, bossBackGlow);
        bossFloorRings.userData = { bossPoolMat, bossVeil, bossBackGlow };
        bossFloorRings.visible = false;
        scene.add(bossFloorRings);

        // 5. Monster Teleport Materialize Laser Beam + Trial Boss Slam Shockwave Ring
        spawnBeamMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.42, 0.65, 7.5, 16, 1, true),
          new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
        );
        spawnBeamMesh.position.set(1.9, 3.6, 0);
        scene.add(spawnBeamMesh);

        trialShockRing = new THREE.Mesh(
          new THREE.RingGeometry(0.65, 1.0, 36),
          new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
        );
        trialShockRing.rotation.x = -Math.PI / 2;
        trialShockRing.position.set(2.55, 0.06, 0);
        trialShockRing.visible = false;
        scene.add(trialShockRing);

        // 6. Five Distinct 3D Zone-Specific Landmarks & Atmospheric Weather Groups
        zoneSceneGroups = [];
        zoneAnimItems = [];
        for (let z = 0; z < 5; z++) {
          const zg = new THREE.Group();
          zg.visible = (z === 0);
          scene.add(zg);
          zoneSceneGroups.push(zg);
        }

        // Zone 0: 雨夜貧民窟 — 3D Slanted Neon Rain Streaks + Floating Cyber Kanji-Style Neon Signboards
        const rainMat = mkGlowMat('#38bdf8', 0.45);
        for (let r = 0; r < 34; r++) {
          const drop = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.52 + (r % 3) * 0.18, 0.012), rainMat);
          drop.rotation.z = 0.14;
          const rx = -7.5 + ((r * 1.73) % 15.0);
          const ry = (r * 0.61) % 6.2;
          const rz = -3.8 + (r % 5) * 1.35;
          drop.position.set(rx, ry, rz);
          zoneSceneGroups[0].add(drop);
          zoneAnimItems.push({ zone: 0, type: 'rain', mesh: drop, speed: 7.5 + (r % 4) * 1.4 });
        }
        for (let sb = 0; sb < 5; sb++) {
          const sCol = sb % 2 === 0 ? '#f43f5e' : '#22d3ee';
          const board = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.35, 0.08), mkGlowMat(sCol, 0.36));
          board.position.set(-5.6 + sb * 2.8, 2.35 + (sb % 2) * 0.55, -4.1 - (sb % 2) * 0.8);
          const glow = mkGlowSprite(sCol, 2.1, 0.32);
          board.add(glow);
          zoneSceneGroups[0].add(board);
        }

        // Zone 1: 霓虹商業區 — High-Speed 3D Flying Cyber Traffic + Giant Rotating Holographic Ad Prisms
        for (let c = 0; c < 10; c++) {
          const dir = c % 2 === 0 ? 1 : -1;
          const carCol = dir > 0 ? '#22d3ee' : '#e879f9';
          const car = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.055, 0.12), mkGlowMat(carCol, 0.82));
          car.position.set(-12 + c * 2.5, 2.2 + (c % 4) * 0.65, -4.4 - (c % 3) * 1.6);
          zoneSceneGroups[1].add(car);
          zoneAnimItems.push({ zone: 1, type: 'traffic', mesh: car, dir, speed: 5.5 + (c % 3) * 2.2 });
        }
        for (let h = 0; h < 3; h++) {
          const hCol = h === 1 ? '#e879f9' : '#22d3ee';
          const holo = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 0), new THREE.MeshBasicMaterial({ color: hexColor(hCol), wireframe: true, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending }));
          holo.position.set(-4.2 + h * 4.2, 3.25 + (h % 2) * 0.45, -6.2);
          holo.add(mkGlowSprite(hCol, 2.2, 0.34));
          zoneSceneGroups[1].add(holo);
          zoneAnimItems.push({ zone: 1, type: 'spinY', mesh: holo, speed: 1.2 + h * 0.3 });
        }

        // Zone 2: 紫紅伺服器海 — Giant 3D Server Rack Monoliths + Rising Fiber-Optic Data Pillars
        const rackMat = mkArmorMat('#090514', '#fb7185', 0.12, 0.85, 0.28, 'panel');
        for (let s = 0; s < 8; s++) {
          const col = s % 2 === 0 ? '#fb7185' : '#a855f7';
          const rack = new THREE.Mesh(new THREE.BoxGeometry(0.75, 6.2, 0.75), rackMat);
          rack.position.set(-7.2 + s * 2.05, 3.1, -4.5 - (s % 2) * 1.8);
          zoneSceneGroups[2].add(rack);
          const beam = mkAuraCylinder(0.14, 0.14, 6.8, col, 0.42);
          beam.position.set(-6.5 + s * 1.9, 3.4, -3.9 - (s % 3) * 1.1);
          zoneSceneGroups[2].add(beam);
          zoneAnimItems.push({ zone: 2, type: 'pulse', mesh: beam, phase: s * 0.9 });
        }

        // Zone 3: 軌道天梯 — Colossal Central Orbital Elevator Megastructure + Ascending Ion Rings + High-Altitude Mist
        const elevShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.78, 16, 12), mkArmorMat('#0e1d36', '#38bdf8', 0.15, 0.88, 0.24, 'panel'));
        elevShaft.position.set(0.2, 7.5, -8.8);
        zoneSceneGroups[3].add(elevShaft);
        for (let r = 0; r < 6; r++) {
          const eRing = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.045, 8, 28), mkGlowMat(r % 2 === 0 ? '#38bdf8' : '#818cf8', 0.75));
          eRing.rotation.x = Math.PI / 2;
          eRing.position.set(0.2, r * 1.4, -8.8);
          zoneSceneGroups[3].add(eRing);
          zoneAnimItems.push({ zone: 3, type: 'rise', mesh: eRing, speed: 2.2, maxY: 8.4 });
        }
        for (let cl = 0; cl < 6; cl++) {
          const mist = mkGlowSprite('#38bdf8', 4.6, 0.22);
          mist.position.set(-6.5 + cl * 2.6, 0.9 + (cl % 2) * 0.7, -5.8 - (cl % 2) * 2.2);
          zoneSceneGroups[3].add(mist);
        }

        // Zone 4: 琥珀虛空核心 — Floating Beveled Obsidian Void Islands + Golden Rift Glow + Rising Amber Embers
        const voidRockMat = mkArmorMat('#181108', '#fbbf24', 0.16, 0.75, 0.36, 'scale');
        for (let v = 0; v < 8; v++) {
          const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38 + (v % 3) * 0.22, 0), voidRockMat);
          const by = 1.6 + (v % 4) * 0.95;
          rock.position.set(-6.2 + v * 1.85, by, -4.4 - (v % 3) * 1.8);
          zoneSceneGroups[4].add(rock);
          zoneAnimItems.push({ zone: 4, type: 'floatRock', mesh: rock, baseY: by, phase: v * 1.1 });
        }
        const riftGlow = mkGlowSprite('#fbbf24', 7.2, 0.34);
        riftGlow.position.set(0.2, 3.4, -10.2);
        zoneSceneGroups[4].add(riftGlow);
        for (let em = 0; em < 16; em++) {
          const ember = mkGlowSprite(em % 2 === 0 ? '#fbbf24' : '#f43f5e', 0.22 + (em % 3) * 0.08, 0.85);
          ember.position.set(-6.8 + ((em * 1.9) % 13.6), (em * 0.48) % 5.2, -3.5 + (em % 4) * 1.2);
          zoneSceneGroups[4].add(ember);
          zoneAnimItems.push({ zone: 4, type: 'rise', mesh: ember, speed: 0.9 + (em % 3) * 0.35, maxY: 5.5 });
        }
      }

      // Build Realistic High-Detail 3D Articulated Cyber Samurai synced with live equipment tiers
      function buildSamurai3D() {
        if (samuraiRig) {
          scene.remove(samuraiRig.root);
          disposeObject(samuraiRig.root);
        }
        const wEq = getEquipItemObj('weapon');
        const hEq = getEquipItemObj('helmet');
        const aEq = getEquipItemObj('armor');
        const uEq = getEquipItemObj('aura');
        const wCol = wEq ? TIER_INFO[wEq.tier].color : '#38BDF8';
        const hCol = hEq ? TIER_INFO[hEq.tier].color : '#22D3EE';
        const aCol = aEq ? TIER_INFO[aEq.tier].color : '#6366F1';
        const wTier = wEq ? TIER_ORDER.indexOf(wEq.tier) : 0;
        const hTier = hEq ? TIER_ORDER.indexOf(hEq.tier) : 0;
        const aTier = aEq ? TIER_ORDER.indexOf(aEq.tier) : 0;

        const root = new THREE.Group();
        const obsidianArmor = mkArmorMat('#0c1324', aCol, 0.10, 0.86, 0.24, 'panel');
        const titaniumArmor = mkArmorMat('#1e2c48', aCol, 0.14, 0.88, 0.22, 'panel');
        const carbonSuit = mkArmorMat('#0a0f1c', 0x000000, 0, 0.45, 0.52, 'carbon');
        const chromeSteel = mkChromeMat('#cbd5e1', aCol, 0.08);
        const goldTrim = mkChromeMat('#fbbf24', '#f59e0b', 0.28);
        const haoriCloth = mkClothMat('#10182b', aCol, 0.06);
        const accentGlow = mkGlowMat(aCol, 0.95);
        const helmGlow = mkGlowMat(hCol, 0.95);
        const weaponGlow = mkGlowMat(wCol, 0.98);
        const whiteGlow = mkGlowMat('#ffffff', 1.0);

        // Volumetric Soft Aura Halo (Ground Mist + Enveloping Energy Veil + Backlit Glow + Rising Sparks)
        let auraGroup = null;
        if (uEq) {
          const uCol = TIER_INFO[uEq.tier].color;
          const uTier = TIER_ORDER.indexOf(uEq.tier);
          const tc = createProceduralTextures();
          auraGroup = new THREE.Group();

          // 1. Soft Radial Ground Glow Pool (no hard ring!)
          const poolSize = 2.35 + uTier * 0.32;
          const floorPool = new THREE.Mesh(
            new THREE.PlaneGeometry(poolSize, poolSize),
            new THREE.MeshBasicMaterial({ map: tc.softGlowTex, color: hexColor(uCol), transparent: true, opacity: 0.56 + uTier * 0.06, blending: THREE.AdditiveBlending, depthWrite: false })
          );
          floorPool.rotation.x = -Math.PI / 2;
          floorPool.position.y = 0.025;
          auraGroup.add(floorPool);

          // 2. Volumetric Enveloping Aura Mist Veil around Samurai
          const veil = mkAuraCylinder(0.82 + uTier * 0.12, 0.54 + uTier * 0.08, 1.95 + uTier * 0.16, uCol, 0.28 + uTier * 0.05);
          veil.position.y = 0.96;
          auraGroup.add(veil);

          // 3. Soft Backlit Halo Glow Sprite behind Torso
          const backGlow = mkGlowSprite(uCol, 2.25 + uTier * 0.35, 0.44 + uTier * 0.06);
          backGlow.position.set(0, 1.05, -0.18);
          auraGroup.add(backGlow);

          // 4. Rising Glowing Aura Motes + Subtle Orbiting Prisms
          const motes = [];
          const moteCnt = 10 + uTier * 2;
          for (let i = 0; i < moteCnt; i++) {
            const sp = mkGlowSprite(i % 3 === 0 ? '#ffffff' : uCol, 0.16 + (i % 3) * 0.06, 0.85);
            auraGroup.add(sp);
            motes.push({ mesh: sp, ang: (i * Math.PI * 2) / moteCnt, rad: 0.42 + (i % 4) * 0.16 + uTier * 0.05, phase: i * 0.37, speed: 0.55 + (i % 3) * 0.22 });
          }
          const orbs = [];
          const cnt = 2 + Math.min(3, uTier);
          for (let i = 0; i < cnt; i++) {
            const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.05 + uTier * 0.007, 0), mkGlowMat(uCol, 0.85));
            orb.scale.set(0.65, 1.5, 0.65);
            auraGroup.add(orb);
            orbs.push({ mesh: orb, idx: i, cnt, rad: 0.78 + uTier * 0.08 });
          }
          auraGroup.userData = { floorPool, veil, backGlow, motes, orbs };
          root.add(auraGroup);
        }

        // Pelvis & Sculpted Articulated Cyber-Samurai Legs
        const body = new THREE.Group();
        body.position.set(0, 0.94, 0);
        root.add(body);

        const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.16, 8), carbonSuit);
        pelvis.position.y = -0.02;
        body.add(pelvis);

        const mkLeg = (zOff) => {
          const hip = new THREE.Group();
          hip.position.set(0, -0.02, zOff);
          hip.add(mkJoint(0.085, carbonSuit, chromeSteel));

          // Sculpted Thigh (tapered cylinder + beveled outer thigh armor plate)
          const thighCore = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.075, 0.44, 10), carbonSuit);
          thighCore.position.y = -0.22;
          hip.add(thighCore);
          const thighPlate = mkBevelPlate([[-0.08, 0.18], [0.10, 0.16], [0.08, -0.18], [-0.07, -0.15]], 0.15, 0.018, obsidianArmor);
          thighPlate.position.set(0.01, -0.22, 0);
          hip.add(thighPlate);
          const thighTrim = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.28, 0.17), accentGlow);
          thighTrim.position.set(0.09, -0.22, 0);
          hip.add(thighTrim);

          // Articulated Knee Joint + Pointed Samurai Knee Guard (Tateage)
          const shinPivot = new THREE.Group();
          shinPivot.position.set(0, -0.44, 0);
          shinPivot.add(mkJoint(0.078, carbonSuit, chromeSteel));

          const kneeGuard = mkBevelPlate([[-0.05, 0.09], [0.11, 0.05], [0.09, -0.08], [-0.04, -0.07]], 0.14, 0.016, titaniumArmor);
          kneeGuard.position.set(0.05, 0.01, 0);
          shinPivot.add(kneeGuard);
          const kneeGlow = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.09), accentGlow);
          kneeGlow.position.set(0.14, 0.01, 0);
          shinPivot.add(kneeGlow);

          // Suneate (Armored Greave / Shin Guard)
          const shinCore = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.058, 0.42, 10), carbonSuit);
          shinCore.position.y = -0.21;
          shinPivot.add(shinCore);
          const greave = mkBevelPlate([[-0.06, 0.16], [0.09, 0.14], [0.07, -0.17], [-0.05, -0.16]], 0.14, 0.016, titaniumArmor);
          greave.position.set(0.02, -0.21, 0);
          shinPivot.add(greave);
          const calfVent = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.04), chromeSteel);
          calfVent.position.set(-0.08, -0.20, 0);
          shinPivot.add(calfVent);

          // Armored Tabi Combat Boot (Heel + Forefoot + Chrome Toe Cap)
          const bootHeel = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.10, 0.15), obsidianArmor);
          bootHeel.position.set(-0.02, -0.43, 0);
          shinPivot.add(bootHeel);
          const bootToe = mkBevelPlate([[-0.04, 0.05], [0.18, 0.02], [0.20, -0.05], [-0.04, -0.05]], 0.14, 0.012, obsidianArmor);
          bootToe.position.set(0.05, -0.43, 0);
          shinPivot.add(bootToe);
          const toeGuard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.15), chromeSteel);
          toeGuard.position.set(0.20, -0.44, 0);
          shinPivot.add(toeGuard);

          hip.add(shinPivot);
          return { hip, shinPivot };
        };
        const backLeg = mkLeg(-0.155);
        const frontLeg = mkLeg(0.155);
        body.add(backLeg.hip, frontLeg.hip);

        // Upper Torso Pivot
        const torso = new THREE.Group();
        torso.position.set(0, 0.05, 0);
        body.add(torso);

        // Waist Belt (Obi) + Golden Buckle + 4-Piece Kusazuri (Samurai Tassets)
        const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.09, 10), haoriCloth);
        belt.position.y = 0.04;
        torso.add(belt);
        const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.12), goldTrim);
        buckle.position.set(0.18, 0.04, 0);
        torso.add(buckle);

        [-0.19, 0.19].forEach(zK => {
          const tasset = mkBevelPlate([[-0.11, 0.02], [0.13, 0.02], [0.16, -0.26], [-0.14, -0.24]], 0.04, 0.01, titaniumArmor);
          tasset.position.set(0, 0.0, zK);
          tasset.rotation.x = zK > 0 ? -0.22 : 0.22;
          const tTrim = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.05), goldTrim);
          tTrim.position.y = -0.23;
          tasset.add(tTrim);
          torso.add(tasset);
        });

        // Sculpted Inner Core + 3-Segment Abdominal Plates
        const innerSpine = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.16, 0.62, 10), carbonSuit);
        innerSpine.position.y = 0.34;
        torso.add(innerSpine);
        for (let ab = 0; ab < 3; ab++) {
          const abPlate = mkBevelPlate([[-0.14, 0.04], [0.19, 0.03], [0.17, -0.04], [-0.14, -0.03]], 0.28 - ab * 0.02, 0.01, obsidianArmor);
          abPlate.position.set(0.02, 0.14 + ab * 0.09, 0);
          torso.add(abPlate);
        }

        // Sculpted Multi-Layered Cyber Breastplate (Do) + Glowing Reactor Core
        const chestPlate = mkBevelPlate([[-0.16, 0.20], [0.24, 0.18], [0.22, -0.14], [-0.15, -0.12]], 0.36, 0.024, obsidianArmor);
        chestPlate.position.set(0.02, 0.46, 0);
        torso.add(chestPlate);
        [-0.10, 0.10].forEach(zP => {
          const pec = mkBevelPlate([[-0.06, 0.12], [0.14, 0.10], [0.12, -0.10], [-0.06, -0.09]], 0.14, 0.016, titaniumArmor);
          pec.position.set(0.14, 0.48, zP);
          torso.add(pec);
        });
        const coreHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.05, 6), chromeSteel);
        coreHousing.rotation.z = Math.PI / 2;
        coreHousing.position.set(0.24, 0.48, 0);
        torso.add(coreHousing);
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), accentGlow);
        core.position.set(0.265, 0.48, 0);
        core.scale.set(0.55, 1.0, 1.0);
        torso.add(core);
        const coreWhite = new THREE.Mesh(new THREE.OctahedronGeometry(0.04, 0), whiteGlow);
        coreWhite.position.set(0.28, 0.48, 0);
        torso.add(coreWhite);

        // Twin Angled Back Thrusters (Cyber Boost Pack)
        [-0.12, 0.12].forEach(zT => {
          const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 0.24, 8), titaniumArmor);
          pod.position.set(-0.22, 0.48, zT);
          pod.rotation.z = 0.45;
          torso.add(pod);
          const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.06, 8), accentGlow);
          nozzle.position.set(-0.28, 0.36, zT);
          nozzle.rotation.z = 0.45;
          torso.add(nozzle);
        });

        // 3-Tier Layered Samurai Shoulder Pauldrons (O-Sode)
        [-1, 1].forEach(side => {
          const sodeGroup = new THREE.Group();
          sodeGroup.position.set(-0.02, 0.62, side * 0.27);
          sodeGroup.rotation.x = side * 0.34;
          sodeGroup.add(mkJoint(0.08, carbonSuit, chromeSteel));
          for (let tier = 0; tier < 3; tier++) {
            const wT = 0.28 - tier * 0.025;
            const plate = mkBevelPlate([[-wT * 0.5, 0.05], [wT * 0.5, 0.04], [wT * 0.54, -0.05], [-wT * 0.54, -0.05]], 0.05, 0.012, tier === 0 ? obsidianArmor : titaniumArmor);
            plate.position.set(0, -0.03 - tier * 0.085, side * (0.04 + tier * 0.025));
            const glowEdge = new THREE.Mesh(new THREE.BoxGeometry(wT * 0.96, 0.014, 0.06), tier === 2 ? goldTrim : accentGlow);
            glowEdge.position.y = -0.048;
            plate.add(glowEdge);
            sodeGroup.add(plate);
          }
          torso.add(sodeGroup);
        });

        // Split Flowing Tactical Haori Coat Tails (Matte Cloth + Neon Hem)
        const coatTail = new THREE.Group();
        coatTail.position.set(-0.16, 0.06, 0);
        [-0.13, 0.13].forEach(zC => {
          const tail = mkBevelPlate([[0, 0.04], [-0.14, -0.04], [-0.46, -0.52], [-0.18, -0.56], [0.06, -0.08]], 0.14, 0.008, haoriCloth);
          tail.position.set(0, 0, zC);
          tail.rotation.y = zC > 0 ? 0.14 : -0.14;
          const hem = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.022, 0.15), accentGlow);
          hem.position.set(-0.31, -0.53, 0);
          hem.rotation.z = -0.12;
          tail.add(hem);
          coatTail.add(tail);
        });
        torso.add(coatTail);

        // Left-Hip Curved Lacquered Scabbard (Saya) + Off-Hand Guarding Arm
        const saya = mkCurveTube([[-0.58, -0.14, -0.24], [-0.18, -0.04, -0.25], [0.26, 0.02, -0.24]], 0.032, 12, 8, obsidianArmor);
        torso.add(saya);
        const koiguchi = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.06, 8), goldTrim);
        koiguchi.rotation.z = Math.PI / 2;
        koiguchi.position.set(0.26, 0.02, -0.24);
        torso.add(koiguchi);

        const offArm = new THREE.Group();
        offArm.position.set(0.04, 0.56, -0.25);
        const offUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.30, 8), carbonSuit);
        offUpper.position.set(0.02, -0.14, -0.02);
        offUpper.rotation.z = 0.25;
        offArm.add(offUpper);
        const offElbow = mkJoint(0.062, carbonSuit, chromeSteel);
        offElbow.position.set(0.06, -0.28, -0.03);
        offArm.add(offElbow);
        const offFore = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.28, 8), titaniumArmor);
        offFore.position.set(0.16, -0.38, -0.01);
        offFore.rotation.z = 0.85;
        offArm.add(offFore);
        torso.add(offArm);

        // Collar + Flowing 6-Segment 3D Cyber Scarf
        const scarfCol = aTier >= 2 ? aCol : '#f43f5e';
        const scarfMat = mkGlowMat(scarfCol, 0.90);
        const collar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.048, 8, 18), mkClothMat(scarfCol, scarfCol, 0.45));
        collar.rotation.x = Math.PI / 2;
        collar.position.set(0, 0.68, 0);
        torso.add(collar);

        const scarfSegs = [];
        let prevScarf = torso;
        for (let s = 0; s < 6; s++) {
          const segPivot = new THREE.Group();
          if (s === 0) segPivot.position.set(-0.15, 0.67, 0);
          else segPivot.position.set(-0.21, 0, 0);
          const segMesh = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.052 - s * 0.007, 0.16 - s * 0.022), scarfMat);
          segMesh.position.x = -0.105;
          segPivot.add(segMesh);
          prevScarf.add(segPivot);
          scarfSegs.push(segPivot);
          prevScarf = segPivot;
        }

        // SR / SSR Swept Sculpted Cyber Wing Blades (Beveled Feathered Energy Fins)
        let wingGroup = null;
        if (wTier >= 3 || aTier >= 3) {
          wingGroup = new THREE.Group();
          wingGroup.position.set(-0.20, 0.54, 0);
          const wWingMat = mkGlowMat(wTier >= 4 ? '#fde047' : wCol, 0.72);
          [-1, 1].forEach(side => {
            for (let f = 0; f < 4; f++) {
              const len = 0.95 - f * 0.14;
              const fin = mkBevelPlate([[0, 0.04], [-len, 0.14], [-len * 0.85, -0.05], [0, -0.03]], 0.02, 0.006, f === 0 ? titaniumArmor : wWingMat);
              fin.position.set(-0.08 - f * 0.06, 0.24 - f * 0.14, side * (0.22 + f * 0.11));
              fin.rotation.z = -0.25 - f * 0.22;
              fin.rotation.y = side * -0.42;
              wingGroup.add(fin);
            }
          });
          torso.add(wingGroup);
        }

        // Sculpted Head: Cyber Kabuto + Menpo Oni Mask + Curved Lathe Kasa + Maedate Crest
        const head = new THREE.Group();
        head.position.set(0.02, 0.80, 0);
        torso.add(head);

        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.14, 10), carbonSuit);
        neck.position.y = -0.10;
        head.add(neck);

        const skull = new THREE.Mesh(new THREE.SphereGeometry(0.185, 16, 12), obsidianArmor);
        skull.scale.set(1.05, 1.0, 0.92);
        head.add(skull);

        // Tactical Menpo (Armored Oni Jaw Mask + Respirator Vent)
        const menpo = mkBevelPlate([[-0.04, 0.02], [0.16, 0.01], [0.14, -0.11], [-0.02, -0.12]], 0.22, 0.014, chromeSteel);
        menpo.position.set(0.05, -0.04, 0);
        head.add(menpo);
        const maskSlit = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.022, 0.14), helmGlow);
        maskSlit.position.set(0.21, -0.07, 0);
        head.add(maskSlit);

        // Cyber Visor with Metallic Frame + Glowing Eyes
        const visorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.078, 0.26), titaniumArmor);
        visorFrame.position.set(0.12, 0.03, 0);
        head.add(visorFrame);
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.045, 0.24), helmGlow);
        visor.position.set(0.135, 0.03, 0);
        head.add(visor);
        const visorCore = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.018, 0.18), whiteGlow);
        visorCore.position.set(0.145, 0.03, 0);
        head.add(visorCore);

        // Sculpted Curved Ronin Kasa (LatheGeometry concave-arched hat + 8 chrome ribs + glowing rim)
        const kasaR = 0.56 + hTier * 0.04;
        const kasaPts = [
          new THREE.Vector2(0.0, 0.27),
          new THREE.Vector2(kasaR * 0.22, 0.23),
          new THREE.Vector2(kasaR * 0.55, 0.14),
          new THREE.Vector2(kasaR * 0.85, 0.05),
          new THREE.Vector2(kasaR, 0.0)
        ];
        const kasaGeo = new THREE.LatheGeometry(kasaPts, 24);
        const kasaMat = mkArmorMat('#0d1528', hCol, 0.12, 0.72, 0.34, 'carbon');
        kasaMat.side = THREE.DoubleSide;
        const kasa = new THREE.Mesh(kasaGeo, kasaMat);
        kasa.position.set(-0.02, 0.08, 0);
        head.add(kasa);

        // Radial Metal Strengthening Ribs on Kasa
        for (let rI = 0; rI < 8; rI++) {
          const ang = (rI * Math.PI * 2) / 8;
          const rib = new THREE.Mesh(new THREE.BoxGeometry(kasaR * 0.96, 0.016, 0.018), chromeSteel);
          rib.position.set(-0.02 + Math.cos(ang) * kasaR * 0.48, 0.215, Math.sin(ang) * kasaR * 0.48);
          rib.rotation.y = -ang;
          rib.rotation.z = -0.44;
          head.add(rib);
        }
        const kasaCap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.09, 0.06, 10), goldTrim);
        kasaCap.position.set(-0.02, 0.36, 0);
        head.add(kasaCap);
        const kasaRim = new THREE.Mesh(new THREE.TorusGeometry(kasaR, 0.018, 8, 32), helmGlow);
        kasaRim.rotation.x = Math.PI / 2;
        kasaRim.position.set(-0.02, 0.08, 0);
        head.add(kasaRim);

        // Kabuto Maedate (Golden Crescent Forehead Crest) + R+ Curved Oni Horns + SSR Halo
        const crestMat = hTier >= 2 ? goldTrim : chromeSteel;
        const crest = mkBevelPlate([[0, -0.02], [0.06, 0.06], [0.02, 0.22], [0.0, 0.09], [-0.02, 0.22], [-0.06, 0.06]], 0.025, 0.008, crestMat);
        crest.rotation.y = Math.PI / 2;
        crest.position.set(0.32, 0.17, 0);
        crest.rotation.z = -0.25;
        head.add(crest);

        if (hTier >= 2) {
          [-1, 1].forEach(side => {
            const horn = mkCurveTube([[0.12, 0.22, side * 0.14], [0.22, 0.34, side * 0.24], [0.16, 0.50, side * 0.28]], 0.026, 10, 6, helmGlow);
            head.add(horn);
          });
        }
        let haloMesh = null;
        if (hTier >= 4) {
          const tc = createProceduralTextures();
          haloMesh = new THREE.Group();
          haloMesh.position.set(-0.02, 0.50, 0);
          const hGlow = mkGlowSprite('#fde047', 1.15, 0.72);
          const hCore = mkGlowSprite('#ffffff', 0.52, 0.85);
          const hDisc = new THREE.Mesh(
            new THREE.PlaneGeometry(0.95, 0.95),
            new THREE.MeshBasicMaterial({ map: tc.softGlowTex, color: 0xfde047, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
          );
          hDisc.rotation.x = Math.PI / 2 - 0.12;
          haloMesh.add(hGlow, hCore, hDisc);
          head.add(haloMesh);
        }

        // Articulated Sword Arm (Upper Arm + Elbow Joint + Kote Gauntlet) + Real Curved Katana
        const swordArm = new THREE.Group();
        swordArm.position.set(0.10, 0.56, 0.27);
        torso.add(swordArm);

        const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.062, 0.24, 10), carbonSuit);
        upperArm.rotation.z = Math.PI / 2;
        upperArm.position.x = 0.10;
        swordArm.add(upperArm);
        const elbowJoint = mkJoint(0.066, carbonSuit, chromeSteel);
        elbowJoint.position.x = 0.22;
        swordArm.add(elbowJoint);

        // Kote (Armored Forearm Gauntlet with Glowing Conduit)
        const kote = mkBevelPlate([[0, 0.068], [0.22, 0.056], [0.22, -0.056], [0, -0.068]], 0.11, 0.012, titaniumArmor);
        kote.position.x = 0.22;
        swordArm.add(kote);
        const koteGlow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.13), accentGlow);
        koteGlow.position.set(0.33, 0.01, 0);
        swordArm.add(koteGlow);

        const katanaPivot = new THREE.Group();
        katanaPivot.position.set(0.45, 0, 0);
        swordArm.add(katanaPivot);

        const bladeLen = 1.52 + wTier * 0.20;
        // Hilt (Tsuka) with Diamond Cord Wraps & Pommel (Kashira)
        const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.38, 10), haoriCloth);
        hilt.rotation.z = Math.PI / 2;
        hilt.position.x = -0.15;
        katanaPivot.add(hilt);
        for (let wr = 0; wr < 5; wr++) {
          const wrapRing = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.008, 6, 10), wr % 2 === 0 ? goldTrim : accentGlow);
          wrapRing.rotation.y = Math.PI / 2;
          wrapRing.position.x = -0.30 + wr * 0.065;
          katanaPivot.add(wrapRing);
        }
        const kashira = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.04, 8), goldTrim);
        kashira.rotation.z = Math.PI / 2;
        kashira.position.x = -0.35;
        katanaPivot.add(kashira);

        // Ornate Octagonal Golden Tsuba (Handguard) + Chrome Habaki (Blade Collar)
        const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.028, 8), goldTrim);
        tsuba.rotation.z = Math.PI / 2;
        tsuba.position.x = 0.045;
        katanaPivot.add(tsuba);
        const habaki = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.065, 0.038), chromeSteel);
        habaki.position.x = 0.085;
        katanaPivot.add(habaki);

        // True Curved Japanese Katana Spine (Mune) + Kissaki Tip + Plasma Cutting Edge
        const curveRise = 0.085;
        const spinePts = [
          [0.10, -0.022],
          [0.10 + bladeLen * 0.45, -0.012],
          [0.10 + bladeLen * 0.85, curveRise * 0.65 - 0.01],
          [0.10 + bladeLen, curveRise + 0.028],
          [0.10 + bladeLen * 0.90, curveRise + 0.032],
          [0.10 + bladeLen * 0.45, 0.026],
          [0.10, 0.028]
        ];
        const bladeSpine = mkBevelPlate(spinePts, 0.018, 0.006, chromeSteel);
        katanaPivot.add(bladeSpine);

        // Glowing Plasma Edge along the curved cutting side
        const edgePts = [
          [0.11, -0.015],
          [0.11 + bladeLen * 0.45, -0.005],
          [0.11 + bladeLen * 0.85, curveRise * 0.65],
          [0.11 + bladeLen * 1.02, curveRise + 0.032],
          [0.11 + bladeLen * 0.86, curveRise * 0.65 - 0.038],
          [0.11 + bladeLen * 0.45, -0.042],
          [0.11, -0.042]
        ];
        const bladePlasma = mkBevelPlate(edgePts, 0.012, 0.004, weaponGlow);
        katanaPivot.add(bladePlasma);
        const bladeCore = mkBevelPlate(edgePts, 0.006, 0.002, whiteGlow);
        bladeCore.position.y = 0.006;
        katanaPivot.add(bladeCore);

        // 3D Additive Blade Smear Arc Mesh (visible during fast swing!)
        const smearMat = mkGlowMat(wCol, 0.52);
        smearMat.side = THREE.DoubleSide;
        const smearGeo = new THREE.RingGeometry(0.42, bladeLen + 0.24, 18, 1, -0.78, 0.78);
        const smearMesh = new THREE.Mesh(smearGeo, smearMat);
        smearMesh.visible = false;
        katanaPivot.add(smearMesh);

        root.position.set(-2.15, 0, 0.15);
        scene.add(root);
        samuraiRig = { root, body, torso, head, backLeg, frontLeg, coatTail, scarfSegs, swordArm, katanaPivot, smearMesh, wingGroup, auraGroup, haloMesh, wCol };
        if (bladeLight) bladeLight.color.set(wCol);
      }

      // Build Realistic High-Detail 3D Hero Guard Construct (all 12 archetypes + soft volumetric awakening glow)
      function buildHeroGuard3D(hr, ascCount) {
        const g = new THREE.Group();
        const hc = hr.color || '#38BDF8';
        const wc = hr.weapon || '#7DD3FC';
        const obsidian = mkArmorMat('#0b1224', hc, 0.14, 0.86, 0.24, 'panel');
        const titanium = mkArmorMat('#1e2c48', hc, 0.18, 0.88, 0.22, 'panel');
        const chrome = mkChromeMat('#cbd5e1', hc, 0.10);
        const gold = mkChromeMat('#fbbf24', '#f59e0b', 0.30);
        const glow1 = mkGlowMat(hc, 0.92);
        const glow2 = mkGlowMat(wc, 0.96);
        const core = new THREE.Group();
        g.add(core);

        // Subtle ambient core glow behind every hero construct
        const baseHalo = mkGlowSprite(hc, 0.88, 0.36);
        baseHalo.position.z = -0.06;
        g.add(baseHalo);

        switch (hr.id) {
          case 'h_01': { // 機忍：精鋼倒角四刃手裏劍浮游體
            const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 8), obsidian);
            hub.rotation.x = Math.PI / 2;
            core.add(hub);
            core.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), glow2));
            for (let i = 0; i < 4; i++) {
              const a = (i * Math.PI) / 2;
              const blade = mkBevelPlate([[0.06, 0.04], [0.36, 0.11], [0.24, -0.04], [0.06, -0.04]], 0.025, 0.006, i % 2 === 0 ? chrome : titanium);
              const edge = mkBevelPlate([[0.10, 0.04], [0.38, 0.12], [0.28, 0.02]], 0.015, 0.003, glow1);
              const arm = new THREE.Group();
              arm.add(blade, edge);
              arm.rotation.z = a;
              core.add(arm);
            }
            break;
          }
          case 'h_02': { // 遊俠：流線倒角複合電漿長弓＋光箭
            const bowCurve = mkCurveTube([[-0.08, 0.36, 0], [0.16, 0.22, 0], [0.22, 0, 0], [0.16, -0.22, 0], [-0.08, -0.36, 0]], 0.026, 14, 6, titanium);
            core.add(bowCurve);
            const riser = mkBevelPlate([[0.14, 0.14], [0.26, 0.08], [0.26, -0.08], [0.14, -0.14]], 0.05, 0.01, chrome);
            core.add(riser);
            const stringL = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.72, 6), glow1);
            stringL.position.x = -0.08;
            core.add(stringL);
            const arrow = mkBevelPlate([[-0.08, 0.015], [0.32, 0.015], [0.32, 0.065], [0.48, 0], [0.32, -0.065], [0.32, -0.015], [-0.08, -0.015]], 0.018, 0.004, glow2);
            core.add(arrow);
            break;
          }
          case 'h_03': { // 法師：多面體魔導水晶＋金屬星盤外框
            const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), glow1);
            crystal.scale.set(0.8, 1.35, 0.8);
            core.add(crystal);
            const frame = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.024, 8, 24), gold);
            frame.rotation.x = 0.85;
            core.add(frame);
            const innerF = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.014, 6, 20), glow2);
            innerF.rotation.y = 0.85;
            core.add(innerF);
            break;
          }
          case 'h_04': { // 騎士：重裝倒角浮游盾艦＋高能雷射長槍
            const shield = mkBevelPlate([[-0.18, 0.24], [0.16, 0.24], [0.24, 0.0], [0.16, -0.24], [-0.18, -0.24]], 0.14, 0.018, titanium);
            core.add(shield);
            const visor = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.18), glow2);
            visor.position.set(0.12, 0.04, 0);
            core.add(visor);
            const lance = mkBevelPlate([[-0.12, 0.04], [0.56, 0.0], [-0.12, -0.04]], 0.03, 0.008, chrome);
            lance.position.set(0.12, -0.14, 0.12);
            const lanceGlow = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.02, 0.04), glow1);
            lanceGlow.position.set(0.24, -0.14, 0.12);
            core.add(lance, lanceGlow);
            break;
          }
          case 'h_05': { // 砲手：雙軌電磁加速砲台（散熱鰭＋蓄能槽）
            const chassis = mkBevelPlate([[-0.22, 0.16], [0.16, 0.14], [0.18, -0.14], [-0.22, -0.16]], 0.22, 0.018, obsidian);
            core.add(chassis);
            [-0.085, 0.085].forEach(yo => {
              const rail = mkBevelPlate([[0.08, 0.028], [0.56, 0.02], [0.56, -0.02], [0.08, -0.028]], 0.045, 0.008, chrome);
              rail.position.y = yo;
              core.add(rail);
            });
            const plasmaCore = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 0.05), glow2);
            plasmaCore.position.set(0.30, 0, 0);
            core.add(plasmaCore);
            break;
          }
          case 'h_06': { // 影刃：雙層掠翼倒角暗影光刃機
            const body = mkBevelPlate([[-0.22, 0], [0.24, 0.09], [0.16, 0], [0.24, -0.09]], 0.08, 0.012, obsidian);
            core.add(body);
            [-1, 1].forEach(s => {
              const wing = mkBevelPlate([[0.06, 0], [-0.28, s * 0.34], [-0.12, s * 0.38], [0.22, s * 0.08]], 0.025, 0.006, titanium);
              const edge = mkBevelPlate([[0.04, s * 0.02], [-0.30, s * 0.36], [-0.18, s * 0.38]], 0.014, 0.003, glow1);
              core.add(wing, edge);
            });
            core.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), glow2));
            break;
          }
          case 'h_07': { // 泰坦：重型倒角堡壘裝甲核＋雙肩加農砲
            const fort = mkBevelPlate([[-0.22, 0.22], [0.22, 0.22], [0.26, -0.18], [-0.26, -0.18]], 0.28, 0.022, obsidian);
            core.add(fort);
            const reactor = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), glow2);
            reactor.position.x = 0.16;
            core.add(reactor);
            [-0.16, 0.16].forEach(zc => {
              const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.44, 8), chrome);
              barrel.rotation.z = Math.PI / 2;
              barrel.position.set(0.24, 0.14, zc);
              core.add(barrel);
            });
            break;
          }
          case 'h_08': { // 反物質：漆黑反物質奇點球＋磁約束倒角片
            core.add(new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), mkArmorMat('#03050c', 0x000000, 0, 0.96, 0.08, 'none')));
            const disk = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 6, 24), glow1);
            disk.rotation.x = 1.1;
            core.add(disk);
            for (let m = 0; m < 4; m++) {
              const a = (m * Math.PI) / 2;
              const fin = mkBevelPlate([[-0.04, 0.10], [0.04, 0.10], [0.03, -0.10], [-0.03, -0.10]], 0.03, 0.006, chrome);
              fin.position.set(Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0);
              fin.rotation.z = a;
              core.add(fin);
            }
            break;
          }
          case 'h_09': { // 虛空：雙彎鐮裂隙刃翼＋虛空菱核
            core.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), glow2));
            [-1, 1].forEach(s => {
              const scythe = mkCurveTube([[0, s * 0.08, 0], [-0.14, s * 0.28, 0], [0.16, s * 0.40, 0], [0.34, s * 0.22, 0]], 0.026, 10, 6, glow1);
              core.add(scythe);
            });
            break;
          }
          case 'h_10': { // 龍翼：機械龍首核心＋展開雙龍翼刃
            const head = mkBevelPlate([[-0.18, 0.08], [0.24, 0.04], [0.28, -0.04], [-0.14, -0.08]], 0.14, 0.014, obsidian);
            core.add(head);
            const eye = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.035, 0.16), glow2);
            eye.position.set(0.08, 0.02, 0);
            core.add(eye);
            [-1, 1].forEach(s => {
              const wing = mkBevelPlate([[0, 0], [-0.36, 0.28], [-0.14, 0.04], [-0.32, -0.18]], 0.02, 0.006, glow1);
              wing.position.set(-0.08, 0.04, s * 0.18);
              wing.rotation.y = s * -0.45;
              core.add(wing);
            });
            break;
          }
          case 'h_11': { // 艾拉：精密黃金機械時鐘星盤
            const dial = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 8, 28), gold);
            core.add(dial);
            const inner = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.014, 6, 24), glow1);
            core.add(inner);
            core.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), glow2));
            const h1 = mkBevelPlate([[0, 0.02], [0.22, 0], [0, -0.02]], 0.015, 0.004, chrome);
            const h2 = mkBevelPlate([[0, 0.018], [0.16, 0], [0, -0.018]], 0.015, 0.004, gold);
            h2.rotation.z = 1.9;
            core.add(h1, h2);
            break;
          }
          default: { // h_12 六翼黃金機神：精金倒角神核＋六片羽毛光翼
            const hull = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), gold);
            hull.scale.set(0.9, 1.3, 0.9);
            core.add(hull);
            core.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.10, 0), glow2));
            for (let wI = -1; wI <= 1; wI++) {
              [-1, 1].forEach(s => {
                const feather = mkBevelPlate([[0, 0.03], [-0.42, 0.09], [-0.34, -0.03], [0, -0.02]], 0.018, 0.005, wI === 0 ? gold : glow1);
                feather.position.set(-0.08, wI * 0.14, s * 0.18);
                feather.rotation.z = wI * -0.25;
                feather.rotation.y = s * -0.48;
                core.add(feather);
              });
            }
          }
        }

        // Soft Volumetric Awakening Aura Glow for ★1+ (replaces hard torus ring!)
        let ascRing = null;
        if (ascCount >= 1) {
          ascRing = new THREE.Group();
          const aCol = ascCount >= 5 ? '#ffffff' : wc;
          const auraSp = mkGlowSprite(aCol, 1.18 + Math.min(4, ascCount) * 0.10, 0.52 + Math.min(4, ascCount) * 0.06);
          ascRing.add(auraSp);
          const innerSp = mkGlowSprite('#ffffff', 0.56, 0.45);
          ascRing.add(innerSp);
          g.add(ascRing);
        }
        g.userData = { core, ascRing, id: hr.id };
        return g;
      }

      // Build Realistic High-Detail 3D Mecha Monsters (All 10) & 5 Colossal 3D Big Bosses
      function buildMonster3D(obj, isBoss, poolKey = null) {
        detachCurrentMonster();
        if (poolKey && monsterPool.has(poolKey)) {
          const entry = monsterPool.get(poolKey);
          entry.anim.hitMats.forEach(mat => { mat.emissiveIntensity = 0.18; });
          entry.group.visible = true;
          monsterGroup = entry.group;
          monsterAnimData = entry.anim;
          currentMonsterPooled = true;
          return;
        }
        const g = new THREE.Group();
        const id = obj.id || 'm_drone';
        const ac = obj.accent || '#22d3ee';
        const ac2 = obj.accent2 || '#f43f5e';
        const eyeCol = obj.eye || '#ffffff';

        const armorDark = mkArmorMat('#0a1020', ac, 0.12, 0.86, 0.24, 'panel');
        const armorMid = mkArmorMat(obj.c2 || '#1e293b', ac, 0.16, 0.84, 0.26, 'panel');
        const scaleArmor = mkArmorMat(obj.c2 || '#172038', ac, 0.14, 0.80, 0.28, 'scale');
        const carbonFrame = mkArmorMat('#090d18', 0x000000, 0, 0.45, 0.50, 'carbon');
        const chrome = mkChromeMat('#cbd5e1', ac, 0.08);
        const boneMat = mkArmorMat('#d8dee9', ac, 0.12, 0.42, 0.36, 'none');
        const clothDark = mkClothMat('#0d1222', ac, 0.08);
        const neon1 = mkGlowMat(ac, 0.95);
        const neon2 = mkGlowMat(ac2, 0.92);
        const eyeGlow = mkGlowMat(eyeCol, 1.0);
        const anim = { parts: [], hitMats: [armorDark, armorMid, scaleArmor], baseScale: isBoss ? 1.34 : 1.04 };

        if (id === 'm_hound') {
          // 1. Cyber Stalker Hound: Articulated Spine, Armored Ribcage, Fanged Snout, 4 Reverse-Joint Legs, Blade Tail
          const spine = mkCurveTube([[-0.56, 0.88, 0], [-0.12, 0.96, 0], [0.32, 0.86, 0], [0.64, 0.82, 0]], 0.11, 12, 8, carbonFrame);
          g.add(spine);
          // Layered Chest & Haunch Armor Plates
          const chest = mkBevelPlate([[-0.45, 0.26], [0.18, 0.22], [0.14, -0.22], [-0.38, -0.18]], 0.46, 0.03, armorMid);
          chest.position.set(-0.18, 0.88, 0);
          g.add(chest);
          const haunch = mkBevelPlate([[-0.18, 0.18], [0.34, 0.14], [0.28, -0.16], [-0.14, -0.14]], 0.36, 0.025, armorDark);
          haunch.position.set(0.38, 0.84, 0);
          g.add(haunch);
          // Dorsal Heat-Sink Fins
          for (let f = 0; f < 4; f++) {
            const fin = mkBevelPlate([[-0.08, 0], [0.09, 0.16], [0.12, 0]], 0.05, 0.008, f % 2 === 0 ? chrome : neon1);
            fin.position.set(-0.34 + f * 0.24, 1.12 - f * 0.03, 0);
            g.add(fin);
          }
          // Articulated Wolf Head: Armored Upper Snout + Lower Fanged Jaw + Glowing Optics + Ears
          const headG = new THREE.Group();
          headG.position.set(-0.62, 1.02, 0);
          const skull = mkBevelPlate([[-0.44, 0.04], [-0.12, 0.20], [0.20, 0.16], [0.16, -0.04], [-0.38, -0.05]], 0.30, 0.02, armorDark);
          headG.add(skull);
          const jaw = mkBevelPlate([[-0.38, -0.06], [0.10, -0.06], [0.06, -0.16], [-0.32, -0.14]], 0.22, 0.015, chrome);
          jaw.rotation.z = 0.18;
          headG.add(jaw);
          [-0.08, 0.08].forEach(zf => {
            const fang = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.10, 5), chrome);
            fang.rotation.z = Math.PI;
            fang.position.set(-0.32, -0.07, zf);
            headG.add(fang);
            const eye = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.045, 0.04), eyeGlow);
            eye.position.set(-0.18, 0.08, zf * 1.9);
            headG.add(eye);
            const ear = mkBevelPlate([[0, 0], [0.18, 0.24], [0.08, 0]], 0.04, 0.008, armorMid);
            ear.position.set(0.06, 0.16, zf * 1.5);
            headG.add(ear);
          });
          g.add(headG);
          // Segmented Curved Plasma Whip Tail
          const tail = mkCurveTube([[0.64, 0.86, 0], [0.95, 1.02, 0], [1.15, 1.34, 0]], 0.042, 10, 6, chrome);
          g.add(tail);
          const tailBlade = mkBevelPlate([[0, 0.04], [0.36, 0.14], [0.26, -0.04], [0, -0.03]], 0.025, 0.006, neon1);
          tailBlade.position.set(1.12, 1.32, 0);
          tailBlade.rotation.z = 0.8;
          g.add(tailBlade);
          // 4 Reverse-Joint Cybernetic Legs with Hydraulic Pistons & Claws
          [[-0.42, 0.26], [-0.42, -0.26], [0.46, 0.24], [0.46, -0.24]].forEach(([lx, lz], i) => {
            const legG = new THREE.Group();
            legG.position.set(lx, 0.78, lz);
            legG.add(mkJoint(0.085, carbonFrame, chrome));
            const upper = mkBevelPlate([[-0.06, 0], [0.08, 0], [0.16, -0.34], [0.04, -0.34]], 0.10, 0.012, armorMid);
            legG.add(upper);
            const knee = mkJoint(0.065, carbonFrame, neon1);
            knee.position.set(0.10, -0.34, 0);
            legG.add(knee);
            const lower = mkBevelPlate([[0.05, -0.34], [0.14, -0.34], [-0.02, -0.72], [-0.09, -0.72]], 0.08, 0.01, armorDark);
            legG.add(lower);
            const claw = mkBevelPlate([[-0.16, -0.74], [0.02, -0.68], [0.02, -0.76]], 0.10, 0.008, chrome);
            legG.add(claw);
            g.add(legG);
            anim.parts.push({ mesh: legG, type: 'leg', phase: i * 1.6 });
          });
        } else if (id === 'm_jelly') {
          // 2. Abyssal Bio-Mech Jellyfish: Lathe Bell Dome + 8 Exoskeleton Ribs + Neural Core + 8 Curved Tentacles
          const bellPts = [
            new THREE.Vector2(0.0, 0.56),
            new THREE.Vector2(0.28, 0.52),
            new THREE.Vector2(0.56, 0.34),
            new THREE.Vector2(0.72, 0.08),
            new THREE.Vector2(0.66, -0.06),
            new THREE.Vector2(0.54, 0.02)
          ];
          const domeMat = mkArmorMat(obj.c2 || '#1e1b4b', ac, 0.22, 0.72, 0.18, 'scale');
          domeMat.side = THREE.DoubleSide;
          const dome = new THREE.Mesh(new THREE.LatheGeometry(bellPts, 24), domeMat);
          dome.position.y = 1.18;
          g.add(dome);
          for (let r = 0; r < 8; r++) {
            const ang = (r * Math.PI * 2) / 8;
            const rib = mkCurveTube([[0, 1.74, 0], [Math.cos(ang) * 0.45, 1.56, Math.sin(ang) * 0.45], [Math.cos(ang) * 0.72, 1.22, Math.sin(ang) * 0.72]], 0.024, 8, 6, r % 2 === 0 ? chrome : neon1);
            g.add(rib);
          }
          const rim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.032, 8, 28), neon1);
          rim.rotation.x = Math.PI / 2;
          rim.position.y = 1.16;
          g.add(rim);
          // Floating Neural Reactor Core inside Bell
          const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 1), eyeGlow);
          core.position.y = 1.26;
          g.add(core);
          const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.02, 6, 20), neon2);
          coreRing.position.y = 1.26;
          g.add(coreRing);
          anim.parts.push({ mesh: coreRing, type: 'spinXY', speed: 2.8 });
          // 8 Curved Organic-Mech Whip Tentacles
          for (let t = 0; t < 8; t++) {
            const a = (t * Math.PI * 2) / 8;
            const rad = 0.34 + (t % 2) * 0.14;
            const tg = new THREE.Group();
            tg.position.set(Math.cos(a) * rad, 1.12, Math.sin(a) * rad);
            const whip = mkCurveTube([[0, 0, 0], [0.06, -0.32, 0.04], [-0.06, -0.66, -0.04], [0.04, -0.96, 0]], 0.024, 10, 6, t % 2 === 0 ? neon1 : armorDark);
            tg.add(whip);
            const tip = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 5), t % 2 === 0 ? eyeGlow : neon2);
            tip.rotation.z = Math.PI;
            tip.position.set(0.04, -1.02, 0);
            tg.add(tip);
            g.add(tg);
            anim.parts.push({ mesh: tg, type: 'sway', phase: t * 0.85 });
          }
        } else if (id === 'm_drone') {
          // 3. Stealth Assault Blade Drone: Swept-Wing Stealth Fuselage + Ducted VTOL Turbines + Optical Lens + Mantis Blades
          const hull = mkBevelPlate([[-0.72, 0.0], [-0.20, 0.28], [0.58, 0.22], [0.68, -0.04], [0.30, -0.24], [-0.42, -0.18]], 0.44, 0.04, armorMid);
          hull.position.y = 1.24;
          g.add(hull);
          // Dorsal Armor Cowling & Stabilizer Fin
          const fin = mkBevelPlate([[-0.1, 0], [0.55, 0.36], [0.65, 0]], 0.04, 0.01, armorDark);
          fin.position.set(0.05, 1.46, 0);
          g.add(fin);
          // Multi-Ring Optical Targeting Lens
          const lensHood = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.16, 14), chrome);
          lensHood.rotation.z = Math.PI / 2;
          lensHood.position.set(-0.66, 1.24, 0);
          g.add(lensHood);
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), eyeGlow);
          eye.position.set(-0.71, 1.24, 0);
          g.add(eye);
          // Twin Ducted VTOL Rotors + Under-slung Curved Mantis Plasma Blades
          [-1, 1].forEach(side => {
            const duct = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 8, 20), armorDark);
            duct.rotation.x = Math.PI / 2;
            duct.position.set(0.05, 1.56, side * 0.56);
            g.add(duct);
            const strut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.42), chrome);
            strut.position.set(0.05, 1.42, side * 0.34);
            g.add(strut);
            const rotor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.022, 0.09), neon1);
            rotor.position.set(0.05, 1.56, side * 0.56);
            g.add(rotor);
            anim.parts.push({ mesh: rotor, type: 'spinY', speed: 20 * side });
            const mantis = mkBevelPlate([[0, 0], [-0.46, -0.34], [-0.62, -0.68], [-0.22, -0.44], [0.12, -0.08]], 0.025, 0.008, neon1);
            mantis.position.set(-0.18, 1.06, side * 0.38);
            g.add(mantis);
            anim.parts.push({ mesh: mantis, type: 'sway', phase: side });
          });
        } else if (id === 'm_orb') {
          // 4. Astral Gravity Orb: Fractured Obsidian Shell Plates + Plasma Core + 3-Axis Precision Gyro Rings
          const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.30, 1), eyeGlow);
          core.position.y = 1.24;
          g.add(core);
          for (let p = 0; p < 6; p++) {
            const a = (p * Math.PI * 2) / 6;
            const shellPlate = mkBevelPlate([[-0.18, 0.24], [0.18, 0.24], [0.24, -0.18], [-0.24, -0.18]], 0.06, 0.015, p % 2 === 0 ? armorDark : armorMid);
            shellPlate.position.set(Math.cos(a) * 0.46, 1.24 + (p % 2 === 0 ? 0.14 : -0.14), Math.sin(a) * 0.46);
            shellPlate.lookAt(0, 1.24, 0);
            g.add(shellPlate);
            anim.parts.push({ mesh: shellPlate, type: 'orbit', rad: 0.48, y: 1.24 + (p % 2 === 0 ? 0.12 : -0.12), phase: a, speed: 1.4 });
          }
          const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.90, 0.042, 8, 36), chrome);
          r1.position.y = 1.24;
          const r1Glow = new THREE.Mesh(new THREE.TorusGeometry(0.90, 0.018, 6, 36), neon1);
          r1.add(r1Glow);
          const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.034, 8, 32), armorMid);
          r2.position.y = 1.24;
          const r2Glow = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.016, 6, 32), eyeGlow);
          r2.add(r2Glow);
          g.add(r1, r2);
          anim.parts.push({ mesh: r1, type: 'spinXY', speed: 2.0 }, { mesh: r2, type: 'spinXY', speed: -2.6 });
        } else if (id === 'm_wraith') {
          // 5. Data Phantom Reaper: Layered Tattered Cyber Cloak + Deep Hood + Skull Mask + Giant Energy Scythe + Runes
          const cloakCore = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.56, 1.45, 10, 1, true), clothDark);
          cloakCore.position.y = 0.94;
          g.add(cloakCore);
          for (let t = 0; t < 6; t++) {
            const a = (t * Math.PI * 2) / 6;
            const strip = mkBevelPlate([[-0.12, 0.3], [0.12, 0.3], [0.18, -0.45], [0, -0.68], [-0.16, -0.42]], 0.03, 0.008, t % 2 === 0 ? clothDark : armorDark);
            strip.position.set(Math.cos(a) * 0.32, 0.85, Math.sin(a) * 0.32);
            strip.rotation.y = -a + Math.PI / 2;
            g.add(strip);
          }
          // Armored Shoulder Mantle + Deep Hood + Glowing Reaper Visor
          const mantle = mkBevelPlate([[-0.38, 0.14], [0.38, 0.14], [0.28, -0.14], [-0.28, -0.14]], 0.58, 0.02, armorMid);
          mantle.position.y = 1.48;
          g.add(mantle);
          const hood = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.56, 10), clothDark);
          hood.position.set(0.02, 1.76, 0);
          hood.rotation.z = 0.25;
          g.add(hood);
          const mask = mkBevelPlate([[-0.08, 0.14], [0.12, 0.12], [0.08, -0.14], [-0.08, -0.10]], 0.22, 0.012, chrome);
          mask.position.set(-0.20, 1.66, 0);
          g.add(mask);
          const eye = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.05, 0.24), eyeGlow);
          eye.position.set(-0.26, 1.69, 0);
          g.add(eye);
          // Giant Curved Plasma Scythe
          const scytheG = new THREE.Group();
          scytheG.position.set(-0.46, 1.15, 0.34);
          const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.85, 8), chrome);
          shaft.rotation.z = 0.35;
          scytheG.add(shaft);
          const sBlade = mkBevelPlate([[0, 0], [-0.65, 0.16], [-0.95, -0.22], [-0.45, -0.05], [-0.05, -0.14]], 0.022, 0.008, neon1);
          sBlade.position.set(-0.28, 0.78, 0);
          scytheG.add(sBlade);
          g.add(scytheG);
          anim.parts.push({ mesh: scytheG, type: 'sway', phase: 0 });
          for (let i = 0; i < 4; i++) {
            const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), i % 2 === 0 ? neon1 : eyeGlow);
            g.add(shard);
            anim.parts.push({ mesh: shard, type: 'orbit', rad: 0.88, y: 1.20, phase: i * 1.57, speed: 2.5 });
          }
        } else if (id === 'm_bone') {
          // 6. Cyber Skeletal Blademaster: Vertebrae Spine + 5 Curved Ribs + Soul Core + Sculpted Skull + Serrated Greatsword
          const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 1.18, 8), carbonFrame);
          spine.position.y = 0.92;
          g.add(spine);
          for (let r = 0; r < 4; r++) {
            const rib = new THREE.Mesh(new THREE.TorusGeometry(0.24 + r * 0.02, 0.028, 6, 16, Math.PI * 1.65), boneMat);
            rib.rotation.x = Math.PI / 2;
            rib.rotation.z = Math.PI * 0.18;
            rib.position.y = 0.72 + r * 0.15;
            g.add(rib);
          }
          const soul = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), neon1);
          soul.position.set(-0.04, 1.02, 0);
          g.add(soul);
          // Pelvis + Skeletal Legs
          [-0.16, 0.16].forEach((zl, idx) => {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.72, 8), boneMat);
            leg.position.set(0, 0.36, zl);
            g.add(leg);
            anim.parts.push({ mesh: leg, type: 'leg', phase: idx * Math.PI });
          });
          // Sculpted Armored Skull + Horned Crown + Glowing Eye Sockets
          const skull = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), boneMat);
          skull.scale.set(1.1, 1.05, 0.92);
          skull.position.y = 1.62;
          g.add(skull);
          const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.24), boneMat);
          jaw.position.set(-0.08, 1.44, 0);
          g.add(jaw);
          [-0.08, 0.08].forEach(ze => {
            const eye = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), eyeGlow);
            eye.position.set(-0.20, 1.64, ze);
            g.add(eye);
            const shPad = mkBevelPlate([[-0.18, 0.12], [0.18, 0.12], [0.22, -0.10], [-0.22, -0.10]], 0.14, 0.015, armorDark);
            shPad.position.set(0, 1.32, ze * 4.2);
            g.add(shPad);
          });
          // Giant Serrated Cyber Greatsword
          const swordG = new THREE.Group();
          swordG.position.set(-0.56, 1.14, 0.28);
          const blade = mkBevelPlate([[-0.08, -0.52], [0.08, -0.52], [0.14, 0.45], [0.04, 0.56], [0.12, 0.68], [0, 0.95], [-0.12, 0.62], [-0.06, 0.48]], 0.035, 0.01, armorMid);
          const edge = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.32, 0.05), eyeGlow);
          edge.position.set(-0.08, 0.16, 0);
          swordG.add(blade, edge);
          swordG.rotation.z = 0.42;
          g.add(swordG);
          anim.parts.push({ mesh: swordG, type: 'sway', phase: 0 });
        } else if (id === 'm_eye') {
          // 7. Beholder Surveillance Mech: Segmented Outer Eyeball Carapace + Precision Camera Iris + 4 Articulated Mech Claws
          const shell = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 16), armorMid);
          shell.position.y = 1.26;
          g.add(shell);
          // Equatorial Armor Band & Rear Thruster
          const band = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.055, 8, 28), armorDark);
          band.position.y = 1.26;
          g.add(band);
          // Multi-Layer Mechanical Camera Aperture Lens
          const bezel1 = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.14, 18), chrome);
          bezel1.rotation.z = Math.PI / 2;
          bezel1.position.set(-0.54, 1.26, 0);
          g.add(bezel1);
          const iris = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.10, 18), neon1);
          iris.rotation.z = Math.PI / 2;
          iris.position.set(-0.59, 1.26, 0);
          g.add(iris);
          const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.075), eyeGlow);
          pupil.position.set(-0.63, 1.26, 0);
          g.add(pupil);
          // 4 Orbiting Articulated Grabber Claws
          for (let c = 0; c < 4; c++) {
            const clawG = new THREE.Group();
            const seg1 = mkBevelPlate([[-0.18, 0.05], [0.16, 0.08], [0.16, -0.08], [-0.18, -0.05]], 0.08, 0.012, armorDark);
            const tip = mkBevelPlate([[-0.16, 0.04], [-0.42, 0.0], [-0.16, -0.06]], 0.04, 0.008, neon1);
            clawG.add(seg1, tip);
            g.add(clawG);
            anim.parts.push({ mesh: clawG, type: 'orbit', rad: 0.98, y: 1.26, phase: c * Math.PI / 2, speed: 1.8 });
          }
        } else if (id === 'm_garg') {
          // 8. Dark Cyber Gargoyle: Sculpted Muscular Demon Torso + Curved Horns + Articulated Multi-Rib Bat Wings
          const torso = mkBevelPlate([[-0.22, 0.48], [0.28, 0.44], [0.18, -0.45], [-0.18, -0.45]], 0.42, 0.035, scaleArmor);
          torso.position.y = 1.15;
          g.add(torso);
          const chestV = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), neon1);
          chestV.position.set(-0.24, 1.24, 0);
          g.add(chestV);
          const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), armorDark);
          head.position.set(-0.14, 1.72, 0);
          g.add(head);
          const eye = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.28), eyeGlow);
          eye.position.set(-0.28, 1.74, 0);
          g.add(eye);
          [-1, 1].forEach(s => {
            const horn = mkCurveTube([[-0.10, 1.84, s * 0.12], [0.06, 2.08, s * 0.26], [0.26, 2.18, s * 0.22]], 0.032, 8, 6, chrome);
            g.add(horn);
            // Multi-Fingered Mechanical Bat Wing
            const wingG = new THREE.Group();
            wingG.position.set(0.12, 1.44, s * 0.22);
            const spar = mkCurveTube([[0, 0, 0], [0.12, 0.36, s * 0.56], [0.24, 0.14, s * 1.18]], 0.036, 10, 6, armorDark);
            wingG.add(spar);
            const membrane = mkBevelPlate([[0, 0], [0.15, 0.34], [0.25, 0.12], [0.10, -0.42], [-0.08, -0.28]], 0.018, 0.004, neon1);
            membrane.rotation.y = s * -Math.PI * 0.46;
            membrane.scale.set(2.1, 1.2, 1);
            membrane.position.set(0.08, 0.04, s * 0.56);
            wingG.add(membrane);
            g.add(wingG);
            anim.parts.push({ mesh: wingG, type: 'flap', side: s, speed: 6.0 });
          });
        } else if (id === 'm_golem') {
          // 9. Heavy Bastion Titan Golem: Layered Reactive Chest Armor + Vent Grille + Hydraulic Arms + Hex Plasma Greatshield
          const chest = mkBevelPlate([[-0.44, 0.54], [0.46, 0.50], [0.36, -0.46], [-0.36, -0.46]], 0.82, 0.045, armorMid);
          chest.position.y = 1.12;
          g.add(chest);
          // Chest Cooling Vent Grilles + Reactor Slits
          for (let v = 0; v < 3; v++) {
            const vent = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.06, 0.44), v === 1 ? neon1 : chrome);
            vent.position.set(-0.46, 1.28 - v * 0.14, 0);
            g.add(vent);
          }
          // Armored Bunker Head with T-Visor
          const head = mkBevelPlate([[-0.22, 0.18], [0.24, 0.16], [0.22, -0.14], [-0.22, -0.14]], 0.44, 0.03, armorDark);
          head.position.set(-0.04, 1.76, 0);
          g.add(head);
          const visor = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.40), eyeGlow);
          visor.position.set(-0.24, 1.76, 0);
          g.add(visor);
          // Heavy Legs
          [-0.28, 0.28].forEach((zl, idx) => {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.68, 8), armorDark);
            leg.position.set(0, 0.34, zl);
            g.add(leg);
            anim.parts.push({ mesh: leg, type: 'leg', phase: idx * Math.PI });
          });
          // Massive Multi-Layer Hexagonal Plasma Bastion Shield
          const shieldG = new THREE.Group();
          shieldG.position.set(-0.74, 1.02, 0.12);
          const sBase = mkBevelPlate([[-0.08, 0.68], [0.08, 0.68], [0.12, 0.45], [0.12, -0.45], [0.08, -0.68], [-0.08, -0.68]], 0.92, 0.035, armorDark);
          const sTrim = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.15, 0.24), chrome);
          sTrim.position.x = -0.06;
          const sCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), neon1);
          sCore.scale.set(0.45, 1.8, 1.0);
          sCore.position.x = -0.11;
          shieldG.add(sBase, sTrim, sCore);
          g.add(shieldG);
        } else if (id === 'm_spider') {
          // 10. Tactical Arachnid Walker: Low Octagonal Carapace + Glowing Abdomen Reactor + 6-Eye Cluster + 6 2-Segment Articulated Legs
          const carapace = mkBevelPlate([[-0.62, 0.06], [-0.25, 0.34], [0.46, 0.28], [0.68, 0.02], [0.42, -0.22], [-0.48, -0.20]], 0.72, 0.04, armorMid);
          carapace.position.y = 0.84;
          g.add(carapace);
          // Rear Glowing Plasma Abdomen
          const abd = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), armorDark);
          abd.scale.set(1.25, 0.85, 1.0);
          abd.position.set(0.68, 0.98, 0);
          g.add(abd);
          const abdRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.035, 8, 20), neon2);
          abdRing.rotation.y = Math.PI / 2;
          abdRing.position.set(0.68, 0.98, 0);
          g.add(abdRing);
          // 6-Eye Tactical Optic Cluster + Twin Mandibles
          for (let e = 0; e < 6; e++) {
            const ey = new THREE.Mesh(new THREE.SphereGeometry(e < 2 ? 0.075 : 0.048, 8, 8), eyeGlow);
            ey.position.set(-0.66, 0.84 + (e % 2 === 0 ? 0.06 : -0.04), (e - 2.5) * 0.11);
            g.add(ey);
          }
          [-0.20, 0.20].forEach(zm => {
            const mand = mkCurveTube([[-0.56, 0.70, zm], [-0.84, 0.64, zm * 1.2], [-0.94, 0.72, zm * 0.5]], 0.032, 8, 6, chrome);
            g.add(mand);
          });
          // 6 Two-Segment Articulated Sharp Spider Legs
          for (let s = -1; s <= 1; s += 2) {
            for (let j = 0; j < 3; j++) {
              const legG = new THREE.Group();
              legG.position.set((j - 1) * 0.44, 0.82, s * 0.36);
              legG.add(mkJoint(0.07, carbonFrame, chrome));
              const femur = mkCurveTube([[0, 0, 0], [0, 0.36, s * 0.48]], 0.042, 6, 6, armorDark);
              const knee = mkJoint(0.055, carbonFrame, neon1);
              knee.position.set(0, 0.36, s * 0.48);
              const tibia = mkCurveTube([[0, 0.36, s * 0.48], [0, -0.78, s * 0.82]], 0.032, 8, 6, j % 2 === 0 ? chrome : neon1);
              legG.add(femur, knee, tibia);
              g.add(legG);
              anim.parts.push({ mesh: legG, type: 'leg', phase: j * 1.4 + s });
            }
          }
        } else if (id === 'b_dragon') {
          // BIG BOSS 1: 星界暗黑機龍 (Sculpted Biomech Dragon: Armored Chest + Curved Neck + Fanged Dual-Jaw Head + 4-Spar Wings + Segmented Tail)
          const torso = mkBevelPlate([[-0.45, 0.52], [0.48, 0.46], [0.52, -0.42], [-0.36, -0.48]], 0.68, 0.05, scaleArmor);
          torso.position.set(0.08, 1.18, 0);
          g.add(torso);
          // Armored Rib Plates + Blazing Dragon Core
          for (let ab = 0; ab < 4; ab++) {
            const plate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.52 - ab * 0.05), chrome);
            plate.position.set(-0.36 + ab * 0.04, 1.38 - ab * 0.18, 0);
            g.add(plate);
          }
          const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), neon2);
          chestCore.position.set(-0.44, 1.24, 0);
          g.add(chestCore);
          // Curved Armored Dragon Neck + Dorsal Spines
          const neck = mkCurveTube([[-0.18, 1.56, 0], [-0.38, 1.88, 0], [-0.66, 2.02, 0]], 0.17, 12, 10, scaleArmor);
          g.add(neck);
          for (let sp = 0; sp < 4; sp++) {
            const spine = mkBevelPlate([[0, 0], [0.22, 0.22], [0.16, 0]], 0.05, 0.01, neon2);
            spine.position.set(-0.18 - sp * 0.14, 1.68 + sp * 0.12, 0);
            g.add(spine);
          }
          // Fierce Sculpted Dragon Head (Upper Snout + Articulated Lower Jaw + Chrome Fangs + Twin Swept Horns)
          const headG = new THREE.Group();
          headG.position.set(-0.74, 2.04, 0);
          const snout = mkBevelPlate([[-0.56, 0.04], [-0.14, 0.24], [0.24, 0.18], [0.20, -0.04], [-0.52, -0.06]], 0.38, 0.025, armorDark);
          headG.add(snout);
          const jaw = mkBevelPlate([[-0.48, -0.08], [0.14, -0.08], [0.10, -0.22], [-0.42, -0.18]], 0.28, 0.02, armorMid);
          jaw.rotation.z = 0.24;
          headG.add(jaw);
          [-0.10, 0.10].forEach(zf => {
            const fang1 = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.14, 5), chrome);
            fang1.rotation.z = Math.PI;
            fang1.position.set(-0.42, -0.08, zf);
            headG.add(fang1);
            const eye = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.06), eyeGlow);
            eye.position.set(-0.22, 0.10, zf * 2.1);
            headG.add(eye);
            const horn = mkCurveTube([[0.06, 0.18, zf * 1.5], [0.36, 0.42, zf * 3.0], [0.68, 0.56, zf * 2.6]], 0.042, 10, 6, neon2);
            headG.add(horn);
          });
          g.add(headG);
          // Colossal Articulated Multi-Spar Cyber Dragon Wings
          [-1, 1].forEach(s => {
            const wingG = new THREE.Group();
            wingG.position.set(0.24, 1.56, s * 0.34);
            const mainSpar = mkCurveTube([[0, 0, 0], [0.26, 0.62, s * 0.78], [0.46, 0.36, s * 1.75]], 0.055, 12, 8, armorDark);
            wingG.add(mainSpar);
            for (let f = 0; f < 3; f++) {
              const finger = mkCurveTube([[0.26, 0.62, s * 0.78], [0.22 - f * 0.12, -0.35 + f * 0.14, s * (1.65 - f * 0.32)]], 0.03, 8, 6, chrome);
              wingG.add(finger);
            }
            const membrane = mkBevelPlate([[0, 0], [0.28, 0.58], [0.48, 0.32], [0.16, -0.62], [-0.14, -0.36]], 0.024, 0.006, neon1);
            membrane.rotation.y = s * -Math.PI * 0.45;
            membrane.scale.set(2.8, 1.4, 1);
            membrane.position.set(0.20, 0.06, s * 0.88);
            wingG.add(membrane);
            g.add(wingG);
            anim.parts.push({ mesh: wingG, type: 'flap', side: s, speed: 3.6 });
          });
          // Segmented Curved Tail with Plasma Spear Tip
          const tail = mkCurveTube([[0.48, 0.82, 0], [1.05, 0.62, 0], [1.55, 0.96, 0], [1.85, 1.38, 0]], 0.09, 14, 8, scaleArmor);
          g.add(tail);
          const tailSpear = mkBevelPlate([[0, 0.08], [0.48, 0.22], [0.34, -0.06], [0, -0.08]], 0.03, 0.01, neon2);
          tailSpear.position.set(1.82, 1.36, 0);
          tailSpear.rotation.z = 0.7;
          g.add(tailSpear);
        } else if (id === 'b_exec') {
          // BIG BOSS 2: 猩紅處刑機神 (Judgment Mecha: V-Tapered Heavy Armor + Crowned Helm + Spiked Gear Halo + Twin Giant Executioner Glaives)
          const torso = mkBevelPlate([[-0.44, 0.68], [0.46, 0.64], [0.28, -0.58], [-0.28, -0.58]], 0.72, 0.045, armorMid);
          torso.position.y = 1.24;
          g.add(torso);
          const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), neon2);
          core.position.set(-0.46, 1.38, 0);
          g.add(core);
          // Crowned Faceless Judgment Helmet + Burning Slit Visor
          const head = mkBevelPlate([[-0.22, 0.26], [0.22, 0.24], [0.18, -0.22], [-0.20, -0.22]], 0.42, 0.025, armorDark);
          head.position.y = 2.14;
          g.add(head);
          const visor = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.065, 0.46), eyeGlow);
          visor.position.set(-0.24, 2.16, 0);
          g.add(visor);
          for (let cr = -1; cr <= 1; cr++) {
            const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.36 + (cr === 0 ? 0.16 : 0), 5), chrome);
            spike.position.set(-0.08, 2.52, cr * 0.16);
            g.add(spike);
          }
          // Massive 3-Tier Cathedral Shoulder Pauldrons
          [-1, 1].forEach(s => {
            const pad = mkBevelPlate([[-0.32, 0.22], [0.32, 0.22], [0.38, -0.24], [-0.38, -0.24]], 0.28, 0.025, armorDark);
            pad.position.set(0, 1.72, s * 0.56);
            pad.rotation.x = s * 0.35;
            const trim = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.05, 0.30), neon2);
            trim.position.y = -0.22;
            pad.add(trim);
            g.add(pad);
          });
          // Rotating Spiked Judgment Gear Halo behind Back
          const haloG = new THREE.Group();
          haloG.position.set(0.32, 1.82, 0);
          const hRing = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.048, 8, 36), chrome);
          hRing.rotation.y = Math.PI / 2;
          const hGlow = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.025, 6, 32), neon2);
          hGlow.rotation.y = Math.PI / 2;
          haloG.add(hRing, hGlow);
          for (let sp = 0; sp < 8; sp++) {
            const a = (sp * Math.PI * 2) / 8;
            const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 4), neon1);
            tooth.position.set(0, Math.cos(a) * 1.04, Math.sin(a) * 1.04);
            tooth.rotation.x = a;
            haloG.add(tooth);
          }
          g.add(haloG);
          anim.parts.push({ mesh: haloG, type: 'spinX', speed: 1.9 });
          // Twin Articulated Executioner Arms + Giant Beveled Crescent War-Cleavers
          [-0.78, 0.78].forEach((zB, i) => {
            const armG = new THREE.Group();
            armG.position.set(-0.36, 1.45, zB);
            const blade = mkBevelPlate([[-0.10, -0.95], [0.08, -0.95], [0.16, 0.72], [0.02, 1.18], [-0.26, 0.84], [-0.14, 0.28]], 0.045, 0.012, armorDark);
            const edge = mkBevelPlate([[-0.12, -0.85], [-0.04, -0.85], [-0.14, 0.28], [-0.28, 0.84], [0.02, 1.22], [-0.34, 0.88]], 0.022, 0.006, neon1);
            armG.add(blade, edge);
            armG.rotation.z = 0.28;
            g.add(armG);
            anim.parts.push({ mesh: armG, type: 'sway', phase: i * Math.PI });
          });
        } else if (id === 'b_carrier') {
          // BIG BOSS 3: 量子天啟母艦 (Multi-Deck Sci-Fi Dreadnought + Command Bridge + Accelerator Bow Cannon + 3 Ion Thrusters + 6 Funnels)
          const hull = mkBevelPlate([[-1.38, 0.02], [-0.62, 0.44], [0.95, 0.36], [1.26, 0.08], [1.18, -0.26], [0.42, -0.40], [-0.88, -0.28]], 0.96, 0.05, armorMid);
          hull.position.y = 1.38;
          g.add(hull);
          // Upper Command Bridge Tower + Sensor Mast
          const bridge = mkBevelPlate([[-0.22, 0], [0.52, 0], [0.64, 0.38], [0.02, 0.42]], 0.44, 0.025, armorDark);
          bridge.position.set(0.22, 1.76, 0);
          g.add(bridge);
          const bridgeWin = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, 0.38), eyeGlow);
          bridgeWin.position.set(0.08, 2.02, 0);
          g.add(bridgeWin);
          // Side Wing Sponsons + Railgun Turrets
          [-1, 1].forEach(s => {
            const wing = mkBevelPlate([[-0.55, 0.06], [0.72, 0.14], [0.85, -0.10], [-0.35, -0.14]], 0.62, 0.02, armorDark);
            wing.position.set(0.10, 1.36, s * 0.72);
            wing.rotation.x = s * 0.22;
            g.add(wing);
            const strip = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.035, 0.08), neon1);
            strip.position.set(0.10, 1.44, s * 0.92);
            g.add(strip);
          });
          // Bow Super-Accelerator Cannon (Concentric Rings + Glowing Core)
          for (let c = 0; c < 3; c++) {
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28 - c * 0.04, 0.028, 8, 20), c === 0 ? chrome : neon1);
            ring.rotation.y = Math.PI / 2;
            ring.position.set(-1.18 - c * 0.14, 1.38, 0);
            g.add(ring);
          }
          const cannon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), eyeGlow);
          cannon.position.set(-1.32, 1.38, 0);
          g.add(cannon);
          // 3 Rear Ion Thruster Nozzles
          [-0.28, 0, 0.28].forEach(zt => {
            const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.24, 12), chrome);
            noz.rotation.z = Math.PI / 2;
            noz.position.set(1.28, 1.34, zt);
            g.add(noz);
            const flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 8), neon1);
            flame.rotation.z = -Math.PI / 2;
            flame.position.set(1.52, 1.34, zt);
            g.add(flame);
          });
          // 6 Orbiting Wedge Attack Funnels
          for (let f = 0; f < 6; f++) {
            const fn = mkBevelPlate([[-0.22, 0], [0.16, 0.09], [0.12, -0.09]], 0.08, 0.01, f % 2 === 0 ? neon2 : chrome);
            g.add(fn);
            anim.parts.push({ mesh: fn, type: 'orbit', rad: 1.56, y: 1.42, phase: (f * Math.PI * 2) / 6, speed: 2.0 });
          }
        } else if (id === 'b_serpent') {
          // BIG BOSS 4: 深淵百足巨蟒 (Mandible-Armed Leviathan Head + 7 Scaled Carapace Segments + Twin Scythe Legs per Segment)
          for (let s = 0; s < 7; s++) {
            const segR = 0.44 - s * 0.036;
            const segG = new THREE.Group();
            segG.position.set(-0.78 + s * 0.40, 1.18, 0);
            const body = new THREE.Mesh(new THREE.SphereGeometry(segR, 14, 12), s === 0 ? armorDark : scaleArmor);
            body.scale.set(1.18, 0.92, 1.05);
            segG.add(body);
            // Dorsal Armored Crest Plate + Energy Ring
            const crest = mkBevelPlate([[-segR * 0.7, 0], [segR * 0.4, segR * 0.55], [segR * 0.8, 0]], 0.08, 0.015, s % 2 === 0 ? chrome : armorMid);
            crest.position.y = segR * 0.72;
            segG.add(crest);
            const ring = new THREE.Mesh(new THREE.TorusGeometry(segR + 0.03, 0.026, 6, 20), s % 2 === 0 ? neon1 : neon2);
            ring.rotation.y = Math.PI / 2;
            segG.add(ring);
            if (s === 0) {
              // Twin Giant Curved Chrome Mandibles + 6 Glowing Eyes
              [-1, 1].forEach(side => {
                const mand = mkCurveTube([[-0.22, -0.06, side * 0.24], [-0.66, -0.10, side * 0.46], [-0.94, 0.02, side * 0.16]], 0.052, 10, 6, chrome);
                segG.add(mand);
                for (let e = 0; e < 3; e++) {
                  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075 - e * 0.014, 8, 8), eyeGlow);
                  eye.position.set(-0.34 + e * 0.12, 0.14 + e * 0.04, side * (0.22 + e * 0.05));
                  segG.add(eye);
                }
              });
            } else {
              // Twin Articulated Scythe Centipede Legs per Body Segment
              [-1, 1].forEach(side => {
                const leg = mkCurveTube([[0, -0.08, side * segR * 0.8], [0.06, -0.34, side * (segR + 0.34)], [-0.08, -0.68, side * (segR + 0.16)]], 0.03, 8, 6, s % 2 === 0 ? neon1 : chrome);
                segG.add(leg);
              });
            }
            g.add(segG);
            anim.parts.push({ mesh: segG, type: 'waveY', baseY: 1.18 - s * 0.04, phase: s * 0.72 });
          }
        } else {
          // BIG BOSS 5: 零號奇點核心 (Black-Hole Event Horizon + Accretion Disk + 8 Floating Obsidian Monoliths + 3-Axis Astrolabe Gyro)
          const horizon = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16), mkArmorMat('#02040a', 0x000000, 0, 0.98, 0.05, 'none'));
          horizon.position.y = 1.40;
          g.add(horizon);
          const accretion = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.055, 8, 36), eyeGlow);
          accretion.rotation.x = Math.PI / 2 - 0.28;
          accretion.position.y = 1.40;
          g.add(accretion);
          anim.parts.push({ mesh: accretion, type: 'spinY', speed: 3.2 });
          // 8 Floating Beveled Obsidian Armor Monoliths orbiting the Singularity
          for (let m = 0; m < 8; m++) {
            const a = (m * Math.PI * 2) / 8;
            const mono = mkBevelPlate([[-0.12, 0.28], [0.12, 0.22], [0.08, -0.26], [-0.14, -0.20]], 0.08, 0.015, m % 2 === 0 ? armorDark : chrome);
            g.add(mono);
            anim.parts.push({ mesh: mono, type: 'orbit', rad: 0.74, y: 1.40 + (m % 2 === 0 ? 0.18 : -0.18), phase: a, speed: 1.3 });
          }
          // 3-Axis Precision Astrolabe Gyro Rings with Glowing Nodes
          const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.042, 8, 40), chrome);
          r1.position.y = 1.40;
          r1.add(new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.018, 6, 40), neon1));
          const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.036, 8, 36), armorMid);
          r2.position.y = 1.40;
          r2.add(new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.016, 6, 36), neon2));
          const r3 = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.025, 4, 4), eyeGlow);
          r3.position.y = 1.40;
          g.add(r1, r2, r3);
          anim.parts.push({ mesh: r1, type: 'spinXY', speed: 1.4 }, { mesh: r2, type: 'spinXY', speed: -2.0 }, { mesh: r3, type: 'spinXY', speed: 2.6 });
        }

        // Stage Boss Crown Horns for promoted regular mobs
        if (isBoss && !obj.isBigBoss) {
          [-1, 1].forEach(side => {
            const horn = mkCurveTube([[0, 1.88, side * 0.18], [-0.10, 2.22, side * 0.34], [-0.22, 2.48, side * 0.26]], 0.045, 10, 6, mkGlowMat('#f43f5e', 0.95));
            g.add(horn);
          });
        }

        g.position.set(1.9, 0, 0);
        g.scale.setScalar(anim.baseScale);
        scene.add(g);
        if (poolKey) {
          if (monsterPool.size >= 30) {
            const oldestKey = monsterPool.keys().next().value;
            const old = monsterPool.get(oldestKey);
            scene.remove(old.group);
            disposeObject(old.group);
            monsterPool.delete(oldestKey);
          }
          monsterPool.set(poolKey, { group: g, anim });
          currentMonsterPooled = true;
        } else {
          currentMonsterPooled = false;
        }
        monsterGroup = g;
        monsterAnimData = anim;
      }

      // Build 5 Colossal, Ultra-Detailed Dedicated 3D Trial Bosses (Boss Rush T1–T5 + EX endless cycle)
      function buildTrialBoss3D(rushTierObj) {
        detachCurrentMonster();
        const g = new THREE.Group();
        const rawTier = Math.max(1, (rushTierObj && rushTierObj.tier) || 1);
        const isEx = rawTier > 5;
        const tier = isEx ? (((rawTier - 6) % 5) + 1) : rawTier;
        const colMain = (rushTierObj && rushTierObj.color) || '#22D3EE';

        const obsidian = mkArmorMat('#080d1a', colMain, 0.14, 0.88, 0.22, 'panel');
        const darkScale = mkArmorMat('#120c1c', colMain, 0.16, 0.82, 0.26, 'scale');
        const titanium = mkArmorMat('#1e2d48', colMain, 0.18, 0.88, 0.22, 'panel');
        const carbon = mkArmorMat('#070a12', 0x000000, 0, 0.45, 0.50, 'carbon');
        const chrome = mkChromeMat('#dbeafe', colMain, 0.12);
        const gold = mkChromeMat('#fbbf24', '#f59e0b', 0.34);
        const crimsonMetal = mkArmorMat('#4c0519', '#f43f5e', 0.22, 0.85, 0.24, 'panel');
        const magmaArmor = mkArmorMat('#2b1106', '#f97316', 0.26, 0.80, 0.28, 'scale');
        const holyWhite = mkArmorMat('#e2e8f0', '#c084fc', 0.16, 0.72, 0.20, 'panel');
        const darkCloth = mkClothMat('#14060d', colMain, 0.10);
        const neonMain = mkGlowMat(colMain, 0.96);
        const whiteGlow = mkGlowMat('#ffffff', 1.0);
        const anim = {
          parts: [],
          hitMats: [obsidian, darkScale, titanium, crimsonMetal, magmaArmor, holyWhite],
          baseScale: isEx ? Math.min(2.26, 2.08 + (rawTier - 6) * 0.015) : (1.88 + (tier - 1) * 0.05),
          isTrial: true
        };

        // Massive Ambient Backlit God-Aura behind every Trial Boss
        const godHalo = mkGlowSprite(colMain, 4.4, 0.46);
        godHalo.position.set(0.1, 1.75, -0.55);
        g.add(godHalo);
        if (isEx) {
          const exHalo = mkGlowSprite('#fbbf24', 5.2, 0.34);
          exHalo.position.set(0.1, 1.75, -0.62);
          g.add(exHalo);
        }

        if (tier === 1) {
          // T1 新星處刑者・零式 — Colossal Plasma Dreadnought Mecha
          const neonSub = mkGlowMat('#3b82f6', 0.92);
          // Armored Dual-Jointed Heavy Mecha Legs + Knee Thrusters
          [-0.36, 0.36].forEach((zl, idx) => {
            const legG = new THREE.Group();
            legG.position.set(0, 0.86, zl);
            legG.add(mkJoint(0.14, carbon, chrome));
            const thigh = mkBevelPlate([[-0.18, 0], [0.20, 0], [0.16, -0.44], [-0.15, -0.42]], 0.26, 0.025, obsidian);
            const knee = mkBevelPlate([[-0.12, 0.14], [0.22, 0.06], [0.16, -0.14], [-0.10, -0.10]], 0.22, 0.02, titanium);
            knee.position.set(-0.08, -0.44, 0);
            const shin = mkBevelPlate([[-0.16, -0.42], [0.16, -0.42], [0.24, -0.84], [-0.22, -0.84]], 0.28, 0.025, titanium);
            const foot = mkBevelPlate([[-0.34, -0.80], [0.26, -0.80], [0.28, -0.92], [-0.38, -0.92]], 0.32, 0.018, obsidian);
            const legGlow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.29), neonMain);
            legGlow.position.set(-0.18, -0.62, 0);
            legG.add(thigh, knee, shin, foot, legGlow);
            g.add(legG);
            anim.parts.push({ mesh: legG, type: 'leg', phase: idx * Math.PI });
          });

          // Pelvis + Skirt Armor + Multi-Layered Torso + Dual-Ring Nova Reactor
          const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.34, 10), carbon);
          waist.position.y = 0.98;
          g.add(waist);
          const torso = mkBevelPlate([[-0.52, 0.56], [0.56, 0.52], [0.42, -0.48], [-0.40, -0.48]], 0.92, 0.055, titanium);
          torso.position.y = 1.56;
          g.add(torso);
          // 6 Ribbed Cooling Vents
          for (let rv = 0; rv < 3; rv++) {
            [-0.28, 0.28].forEach(zv => {
              const vent = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.065, 0.26), rv === 1 ? neonMain : chrome);
              vent.position.set(-0.54, 1.72 - rv * 0.14, zv);
              g.add(vent);
            });
          }
          // Rotating Nova Core Reactor
          const rHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.30, 0.12, 8), chrome);
          rHousing.rotation.z = Math.PI / 2;
          rHousing.position.set(-0.54, 1.60, 0);
          g.add(rHousing);
          const rRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 8, 24), neonMain);
          rRing.rotation.y = Math.PI / 2;
          rRing.position.set(-0.61, 1.60, 0);
          g.add(rRing);
          anim.parts.push({ mesh: rRing, type: 'spinX', speed: 3.5 });
          const rCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), whiteGlow);
          rCore.position.set(-0.62, 1.60, 0);
          g.add(rCore);

          // High-Collar Armored Tactical Head + Tri-Optic Array + Dual Antennae
          const collar = mkBevelPlate([[-0.24, 0.18], [0.36, 0.22], [0.32, -0.06], [-0.22, -0.06]], 0.58, 0.025, obsidian);
          collar.position.y = 2.12;
          g.add(collar);
          const head = mkBevelPlate([[-0.26, 0.22], [0.24, 0.24], [0.22, -0.18], [-0.24, -0.18]], 0.42, 0.028, obsidian);
          head.position.set(-0.04, 2.34, 0);
          g.add(head);
          [-0.12, 0, 0.12].forEach(ze => {
            const opt = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.06, 0.07), ze === 0 ? whiteGlow : neonMain);
            opt.position.set(-0.28, 2.36, ze);
            g.add(opt);
          });
          [-0.18, 0.18].forEach(za => {
            const ant = mkCurveTube([[0.04, 2.52, za], [0.18, 2.86, za * 1.3], [0.34, 3.04, za * 1.4]], 0.024, 8, 6, chrome);
            g.add(ant);
          });

          // Colossal 3-Tier Shoulder Pauldrons + Quad Missile Pods + 4 Back Ion Thruster Wings
          [-1, 1].forEach(s => {
            const shG = new THREE.Group();
            shG.position.set(0.02, 1.98, s * 0.68);
            const pad1 = mkBevelPlate([[-0.34, 0.26], [0.36, 0.24], [0.42, -0.26], [-0.40, -0.26]], 0.34, 0.03, obsidian);
            const pod = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.24), titanium);
            pod.position.set(-0.06, 0.34, s * 0.04);
            for (let m = 0; m < 4; m++) {
              const tip = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), neonMain);
              tip.position.set(-0.21, 0.28 + (m % 2) * 0.11, s * 0.04 + (m < 2 ? -0.05 : 0.05));
              shG.add(tip);
            }
            shG.add(pad1, pod);
            g.add(shG);

            // Twin Swept Ion Thruster Wings per side
            for (let w = 0; w < 2; w++) {
              const wing = mkBevelPlate([[0, 0.12], [0.85 - w * 0.16, 0.42], [0.95 - w * 0.16, 0.08], [0.22, -0.14]], 0.08, 0.015, w === 0 ? titanium : obsidian);
              wing.position.set(0.46, 1.88 - w * 0.38, s * (0.42 + w * 0.18));
              wing.rotation.y = s * -0.45;
              const flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.68, 8), w === 0 ? neonMain : neonSub);
              flame.rotation.z = -Math.PI / 2 - 0.35;
              flame.position.set(0.95, 0.15, 0);
              wing.add(flame);
              g.add(wing);
              anim.parts.push({ mesh: wing, type: 'flap', side: s, speed: 3.2 + w * 0.8 });
            }
          });

          // Right Arm: Massive Plasma Executioner Greatsword
          const swordArm = new THREE.Group();
          swordArm.position.set(-0.34, 1.54, 0.84);
          swordArm.add(mkJoint(0.13, carbon, chrome));
          const blade = mkBevelPlate([[-0.14, -1.15], [0.10, -1.15], [0.18, 0.95], [0.0, 1.52], [-0.26, 1.05], [-0.18, 0.20]], 0.06, 0.016, obsidian);
          const edge = mkBevelPlate([[-0.18, -1.05], [-0.08, -1.05], [-0.18, 0.20], [-0.28, 1.05], [0.0, 1.58], [-0.34, 1.08]], 0.025, 0.008, neonMain);
          swordArm.add(blade, edge);
          swordArm.rotation.z = 0.28;
          g.add(swordArm);
          anim.parts.push({ mesh: swordArm, type: 'sway', phase: 0 });

          // Left Arm: Quad-Barrel Railgun Bastion Shield
          const shieldArm = new THREE.Group();
          shieldArm.position.set(-0.62, 1.46, -0.80);
          const sPlate = mkBevelPlate([[-0.12, 0.78], [0.12, 0.78], [0.18, 0.48], [0.18, -0.48], [0.12, -0.78], [-0.12, -0.78]], 0.68, 0.032, obsidian);
          const sCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), neonMain);
          sCore.position.x = -0.14;
          shieldArm.add(sPlate, sCore);
          for (let b = 0; b < 4; b++) {
            const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.76, 8), chrome);
            barrel.rotation.z = Math.PI / 2;
            barrel.position.set(-0.46, (b < 2 ? 0.22 : -0.22), (b % 2 === 0 ? -0.14 : 0.14));
            shieldArm.add(barrel);
          }
          g.add(shieldArm);
          anim.parts.push({ mesh: shieldArm, type: 'sway', phase: Math.PI });

        } else if (tier === 2) {
          // T2 深淵影刃・夜叉 — Crimson Oni Demon Warlord Mecha
          const goldGlow = mkGlowMat('#facc15', 0.95);
          // Reverse-Jointed Clawed Demon Legs
          [-0.32, 0.32].forEach((zl, idx) => {
            const legG = new THREE.Group();
            legG.position.set(0, 0.94, zl);
            legG.add(mkJoint(0.12, carbon, chrome));
            const thigh = mkBevelPlate([[-0.15, 0], [0.16, 0], [0.22, -0.46], [0.02, -0.46]], 0.22, 0.02, crimsonMetal);
            const shin = mkBevelPlate([[0.04, -0.46], [0.18, -0.46], [-0.08, -0.92], [-0.20, -0.92]], 0.18, 0.018, obsidian);
            const claw = mkBevelPlate([[-0.38, -0.94], [0.06, -0.84], [0.06, -0.96]], 0.22, 0.012, chrome);
            legG.add(thigh, shin, claw);
            g.add(legG);
            anim.parts.push({ mesh: legG, type: 'leg', phase: idx * Math.PI });
          });

          // Sculpted Layered Bone-Ribbed Oni Torso + Blazing Blood Core
          const torso = mkBevelPlate([[-0.36, 0.56], [0.42, 0.52], [0.24, -0.52], [-0.24, -0.52]], 0.68, 0.045, darkScale);
          torso.position.y = 1.54;
          g.add(torso);
          for (let r = 0; r < 4; r++) {
            const rib = mkBevelPlate([[-0.40, 0.04], [0.24, 0.06], [0.20, -0.04], [-0.36, -0.04]], 0.74 - r * 0.07, 0.012, crimsonMetal);
            rib.position.y = 1.82 - r * 0.18;
            g.add(rib);
          }
          const heart = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), neonMain);
          heart.position.set(-0.40, 1.62, 0);
          g.add(heart);

          // Fierce Sculpted Yaksha Oni Head (Dual Swept Crimson Horns + Fanged Jaw + Tri-Eyes)
          const headG = new THREE.Group();
          headG.position.set(-0.10, 2.34, 0);
          const mask = mkBevelPlate([[-0.28, 0.22], [0.24, 0.20], [0.20, -0.20], [-0.24, -0.18]], 0.44, 0.025, obsidian);
          headG.add(mask);
          const jaw = mkBevelPlate([[-0.26, -0.14], [0.16, -0.14], [0.12, -0.28], [-0.22, -0.24]], 0.34, 0.018, chrome);
          jaw.rotation.z = 0.16;
          headG.add(jaw);
          [-0.12, 0.12].forEach(zf => {
            const fang = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.14, 5), whiteGlow);
            fang.rotation.z = Math.PI;
            fang.position.set(-0.22, -0.14, zf);
            headG.add(fang);
            const eye = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.10), goldGlow);
            eye.position.set(-0.26, 0.06, zf * 1.4);
            headG.add(eye);
            // Swept Giant Yaksha Demon Horns
            const horn1 = mkCurveTube([[0, 0.20, zf * 1.3], [-0.14, 0.56, zf * 2.6], [0.16, 0.96, zf * 3.1]], 0.052, 12, 8, neonMain);
            const horn2 = mkCurveTube([[0.06, 0.12, zf * 1.6], [0.28, 0.38, zf * 2.8], [0.46, 0.56, zf * 2.4]], 0.032, 8, 6, chrome);
            headG.add(horn1, horn2);
          });
          const thirdEye = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), whiteGlow);
          thirdEye.position.set(-0.29, 0.16, 0);
          headG.add(thirdEye);
          g.add(headG);

          // Tattered Shadow Battle Cloak + 6 Orbiting Spinning Blood-Katana Wheel
          for (let c = 0; c < 5; c++) {
            const tail = mkBevelPlate([[0, 0], [0.35, -0.18], [0.75, -1.25], [0.22, -1.42]], 0.12, 0.008, darkCloth);
            tail.position.set(0.32, 1.98, (c - 2) * 0.22);
            g.add(tail);
          }
          const wheelG = new THREE.Group();
          wheelG.position.set(0.38, 1.85, 0);
          for (let b = 0; b < 6; b++) {
            const a = (b * Math.PI * 2) / 6;
            const kBlade = mkBevelPlate([[0, 0.05], [0.68, 0.12], [0.92, 0.0], [0.65, -0.06], [0, -0.04]], 0.025, 0.008, b % 2 === 0 ? neonMain : chrome);
            kBlade.position.set(0, Math.cos(a) * 0.85, Math.sin(a) * 0.85);
            kBlade.rotation.x = a;
            wheelG.add(kBlade);
          }
          g.add(wheelG);
          anim.parts.push({ mesh: wheelG, type: 'spinX', speed: 2.4 });

          // Twin Giant Curved Serrated Odachi Blood Blades
          [-0.78, 0.78].forEach((zb, idx) => {
            const armG = new THREE.Group();
            armG.position.set(-0.38, 1.56, zb);
            armG.add(mkJoint(0.12, carbon, gold));
            const odachi = mkBevelPlate([[-0.08, -0.95], [0.06, -0.95], [0.16, 0.55], [0.04, 0.72], [0.18, 0.92], [-0.14, 1.58], [-0.26, 0.95], [-0.12, 0.25]], 0.036, 0.01, obsidian);
            const edge = mkBevelPlate([[-0.12, -0.85], [-0.04, -0.85], [-0.14, 0.25], [-0.28, 0.95], [-0.14, 1.62], [-0.34, 0.98]], 0.02, 0.006, neonMain);
            armG.add(odachi, edge);
            armG.rotation.z = idx === 0 ? 0.36 : -0.18;
            g.add(armG);
            anim.parts.push({ mesh: armG, type: 'sway', phase: idx * Math.PI });
          });

        } else if (tier === 3) {
          // T3 修羅炎核・阿修羅 — Colossal 3-Faced, 6-Armed Magma War God
          const flameGlow = mkGlowMat('#fbbf24', 0.96);
          // Heavy Armored Pillars Legs
          [-0.38, 0.38].forEach((zl, idx) => {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.26, 0.96, 8), magmaArmor);
            leg.position.set(0, 0.48, zl);
            g.add(leg);
            anim.parts.push({ mesh: leg, type: 'leg', phase: idx * Math.PI });
          });

          // Volcanic Cracked Heavy Torso + Blazing Solar Core + 6 Magma Conduits
          const torso = mkBevelPlate([[-0.52, 0.62], [0.54, 0.58], [0.36, -0.52], [-0.36, -0.52]], 0.96, 0.055, magmaArmor);
          torso.position.y = 1.52;
          g.add(torso);
          const sunCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 1), whiteGlow);
          sunCore.position.set(-0.46, 1.58, 0);
          g.add(sunCore);
          g.add(mkGlowSprite('#f97316', 2.2, 0.68)).position.set(-0.52, 1.58, 0);

          // 3-Faced Ashura Crowned Head (Center Main Face + 2 Side Faces + Flaming Crown)
          [-0.24, 0, 0.24].forEach((zf, fi) => {
            const face = mkBevelPlate([[-0.20, 0.22], [0.18, 0.20], [0.16, -0.18], [-0.18, -0.18]], 0.24, 0.02, fi === 1 ? obsidian : magmaArmor);
            face.position.set(fi === 1 ? -0.12 : 0.02, 2.34, zf);
            face.rotation.y = fi === 0 ? 0.55 : (fi === 2 ? -0.55 : 0);
            const eye = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.055, 0.16), flameGlow);
            eye.position.set(-0.18, 0.04, 0);
            face.add(eye);
            g.add(face);
          });
          for (let cr = -2; cr <= 2; cr++) {
            const spike = mkBevelPlate([[-0.06, 0], [0.06, 0], [0, 0.42 - Math.abs(cr) * 0.06]], 0.04, 0.01, cr === 0 ? flameGlow : gold);
            spike.position.set(-0.08, 2.54, cr * 0.13);
            g.add(spike);
          }

          // Giant Blazing Solar Wheel behind Back (12 Flame Spikes)
          const wheelG = new THREE.Group();
          wheelG.position.set(0.42, 1.95, 0);
          const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.055, 8, 36), gold);
          ring1.rotation.y = Math.PI / 2;
          const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.032, 6, 32), neonMain);
          ring2.rotation.y = Math.PI / 2;
          wheelG.add(ring1, ring2);
          for (let sp = 0; sp < 12; sp++) {
            const a = (sp * Math.PI * 2) / 12;
            const flame = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.44, 4), sp % 2 === 0 ? flameGlow : neonMain);
            flame.position.set(0, Math.cos(a) * 1.38, Math.sin(a) * 1.38);
            flame.rotation.x = a;
            wheelG.add(flame);
          }
          g.add(wheelG);
          anim.parts.push({ mesh: wheelG, type: 'spinX', speed: 2.2 });

          // SIX Articulated Giant Arms (2 Upper Axes + 2 Mid Halberd/Shield + 2 Lower Blazing Fists!)
          [-1, 1].forEach(side => {
            // Pair 1 (Upper): Dual Giant Magma Battleaxes
            const arm1 = new THREE.Group();
            arm1.position.set(-0.14, 2.02, side * 0.68);
            arm1.add(mkJoint(0.12, carbon, gold));
            const aShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.45, 8), chrome);
            aShaft.position.set(-0.34, 0.35, side * 0.25);
            aShaft.rotation.z = 0.55;
            const axeHead = mkBevelPlate([[-0.35, 0.36], [0.18, 0.22], [0.12, -0.22], [-0.42, -0.36], [-0.52, 0]], 0.05, 0.015, neonMain);
            axeHead.position.set(-0.68, 0.85, side * 0.25);
            arm1.add(aShaft, axeHead);
            g.add(arm1);
            anim.parts.push({ mesh: arm1, type: 'sway', phase: side * 0.8 });

            // Pair 2 (Mid): Long Flaming Halberd / Spiked War Buckler
            const arm2 = new THREE.Group();
            arm2.position.set(-0.28, 1.56, side * 0.78);
            arm2.add(mkJoint(0.11, carbon, gold));
            const fore = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.16), magmaArmor);
            fore.position.set(-0.34, -0.05, side * 0.12);
            const spear = mkBevelPlate([[-0.72, 0.04], [-1.45, 0], [-0.72, -0.04], [-0.58, 0.18], [-0.58, -0.18]], 0.04, 0.01, flameGlow);
            spear.position.set(0, -0.05, side * 0.12);
            arm2.add(fore, spear);
            g.add(arm2);
            anim.parts.push({ mesh: arm2, type: 'sway', phase: side * 1.9 + 1.2 });

            // Pair 3 (Lower): Heavy Glowing Magma Gauntlet Fists
            const arm3 = new THREE.Group();
            arm3.position.set(-0.22, 1.16, side * 0.64);
            arm3.add(mkJoint(0.10, carbon, chrome));
            const fist = mkBevelPlate([[-0.34, 0.16], [0.10, 0.14], [0.10, -0.14], [-0.34, -0.16]], 0.24, 0.025, obsidian);
            fist.position.set(-0.42, -0.18, side * 0.08);
            const knuck = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, 0.26), flameGlow);
            knuck.position.set(-0.64, -0.18, side * 0.08);
            arm3.add(fist, knuck);
            g.add(arm3);
            anim.parts.push({ mesh: arm3, type: 'sway', phase: side * 2.4 + 2.5 });
          });

        } else if (tier === 4) {
          // T4 星界審判・熾天使 — Colossal 6-Winged Astral Judgment Seraphim
          const cyanGlow = mkGlowMat('#22d3ee', 0.95);
          // Floating Holy Armored Robe Tassets + Slender Platinum-Purple Torso
          const lowerRobe = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.62, 1.12, 10), holyWhite);
          lowerRobe.position.y = 0.72;
          g.add(lowerRobe);
          for (let sk = 0; sk < 6; sk++) {
            const a = (sk * Math.PI * 2) / 6;
            const panel = mkBevelPlate([[-0.14, 0.4], [0.14, 0.4], [0.22, -0.52], [-0.22, -0.52]], 0.04, 0.01, sk % 2 === 0 ? obsidian : gold);
            panel.position.set(Math.cos(a) * 0.42, 0.76, Math.sin(a) * 0.42);
            panel.rotation.y = -a + Math.PI / 2;
            g.add(panel);
          }
          const torso = mkBevelPlate([[-0.36, 0.56], [0.38, 0.54], [0.24, -0.44], [-0.24, -0.44]], 0.62, 0.04, holyWhite);
          torso.position.y = 1.62;
          g.add(torso);
          const chestGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.20, 0), cyanGlow);
          chestGem.scale.set(0.6, 1.4, 1.0);
          chestGem.position.set(-0.38, 1.66, 0);
          g.add(chestGem);

          // Faceless Judgment Seraphim Helm + Glowing Cross Visor + Radiant Triple Halo
          const helm = mkBevelPlate([[-0.20, 0.28], [0.22, 0.26], [0.16, -0.22], [-0.18, -0.22]], 0.36, 0.025, holyWhite);
          helm.position.y = 2.38;
          g.add(helm);
          const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.05), neonMain);
          crossV.position.set(-0.22, 2.38, 0);
          const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.28), whiteGlow);
          crossH.position.set(-0.23, 2.42, 0);
          g.add(crossV, crossH);
          const haloSp = mkGlowSprite('#c084fc', 1.85, 0.62);
          haloSp.position.set(0.08, 2.66, 0);
          g.add(haloSp);

          // SIX Colossal Multi-Feathered Mechanical Seraphim Wings (3 Pairs!)
          [-1, 1].forEach(s => {
            for (let wp = 0; wp < 3; wp++) {
              const wingG = new THREE.Group();
              wingG.position.set(0.24, 2.08 - wp * 0.34, s * 0.32);
              const spar = mkCurveTube([[0, 0, 0], [0.24, 0.42 - wp * 0.14, s * 0.78], [0.46, 0.22 - wp * 0.18, s * (1.78 - wp * 0.18)]], 0.044, 10, 6, gold);
              wingG.add(spar);
              for (let f = 0; f < 5; f++) {
                const flen = 0.72 + f * 0.14 - wp * 0.08;
                const feather = mkBevelPlate([[0, 0.05], [0.16, 0.04], [0.06, -flen], [-0.08, -flen * 0.85]], 0.022, 0.006, f % 2 === 0 ? neonMain : holyWhite);
                feather.position.set(0.10 + f * 0.08, 0.26 - wp * 0.12 - f * 0.03, s * (0.45 + f * 0.28));
                feather.rotation.x = s * 0.28;
                wingG.add(feather);
              }
              g.add(wingG);
              anim.parts.push({ mesh: wingG, type: 'flap', side: s, speed: 2.6 + wp * 0.55 });
            }
          });

          // Dual-Axis Astral Astrolabe Behind Back
          const astro1 = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.036, 8, 40), gold);
          astro1.position.set(0.45, 1.85, 0);
          const astro2 = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.024, 8, 36), cyanGlow);
          astro2.position.set(0.45, 1.85, 0);
          g.add(astro1, astro2);
          anim.parts.push({ mesh: astro1, type: 'spinXY', speed: 1.1 }, { mesh: astro2, type: 'spinXY', speed: -1.6 });

          // Giant Astral Judgment Lance held vertically/angled
          const lanceG = new THREE.Group();
          lanceG.position.set(-0.62, 1.56, 0.52);
          const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.2, 10), gold);
          const tip = mkBevelPlate([[-0.18, 0], [0.18, 0], [0, 1.18]], 0.06, 0.015, neonMain);
          tip.position.y = 1.45;
          const tipCore = mkBevelPlate([[-0.08, 0.08], [0.08, 0.08], [0, 1.05]], 0.08, 0.006, whiteGlow);
          tipCore.position.y = 1.45;
          lanceG.add(shaft, tip, tipCore);
          lanceG.rotation.z = 0.34;
          g.add(lanceG);
          anim.parts.push({ mesh: lanceG, type: 'sway', phase: 0 });

        } else {
          // T5 終焉吞星者・歐米茄 — Cosmic World-Eater Leviathan God
          const magGlow = mkGlowMat('#db2777', 0.95);
          const cyanGlow = mkGlowMat('#38bdf8', 0.96);

          // Colossal Obsidian & Gold Cosmic Upper Body emerging from Void
          const torso = mkBevelPlate([[-0.62, 0.72], [0.64, 0.68], [0.36, -0.64], [-0.36, -0.64]], 1.04, 0.06, obsidian);
          torso.position.y = 1.62;
          g.add(torso);
          // Golden Ribbed Cosmic Armor Collar & Pauldrons
          [-1, 1].forEach(s => {
            const pld = mkBevelPlate([[-0.42, 0.32], [0.44, 0.30], [0.52, -0.28], [-0.48, -0.28]], 0.38, 0.035, gold);
            pld.position.set(0, 2.08, s * 0.78);
            pld.rotation.x = s * 0.32;
            g.add(pld);
          });

          // Chest Black-Hole Singularity + Dual Accretion Disks
          const hole = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 16), mkArmorMat('#010104', 0x000000, 0, 0.99, 0.04, 'none'));
          hole.position.set(-0.52, 1.62, 0);
          g.add(hole);
          const acc1 = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.045, 8, 36), neonMain);
          acc1.rotation.y = Math.PI / 2;
          acc1.position.set(-0.54, 1.62, 0);
          const acc2 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.028, 6, 32), magGlow);
          acc2.rotation.x = 0.75;
          acc2.position.set(-0.54, 1.62, 0);
          g.add(acc1, acc2);
          anim.parts.push({ mesh: acc1, type: 'spinX', speed: 3.4 }, { mesh: acc2, type: 'spinXY', speed: -2.8 });

          // Multi-Eyed Omega Crowned Cosmic Head + Giant Golden Ω Crest
          const head = mkBevelPlate([[-0.28, 0.30], [0.28, 0.28], [0.22, -0.24], [-0.24, -0.24]], 0.48, 0.03, obsidian);
          head.position.set(-0.08, 2.52, 0);
          g.add(head);
          for (let e = 0; e < 6; e++) {
            const ey = new THREE.Mesh(new THREE.SphereGeometry(e < 2 ? 0.068 : 0.048, 8, 8), e < 2 ? whiteGlow : (e < 4 ? cyanGlow : neonMain));
            ey.position.set(-0.36, 2.46 + Math.floor(e / 2) * 0.11, (e % 2 === 0 ? -0.10 : 0.10) * (1 + Math.floor(e / 2) * 0.35));
            g.add(ey);
          }
          const omegaArc = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.048, 8, 28, Math.PI * 1.45), gold);
          omegaArc.rotation.y = Math.PI / 2;
          omegaArc.rotation.x = -Math.PI * 0.22;
          omegaArc.position.set(-0.08, 2.98, 0);
          g.add(omegaArc);

          // SIX Curved Armored Star-Devouring Tentacle Arms with Golden Pincer Claws
          [-1, 1].forEach(s => {
            for (let t = 0; t < 3; t++) {
              const armG = new THREE.Group();
              armG.position.set(0.05, 1.85 - t * 0.42, s * 0.62);
              const tent = mkCurveTube([
                [0, 0, 0],
                [-0.36, 0.24 - t * 0.18, s * (0.58 + t * 0.12)],
                [-0.92, -0.05 - t * 0.16, s * (0.92 - t * 0.08)],
                [-1.32, 0.12 - t * 0.22, s * 0.56]
              ], 0.065 - t * 0.008, 12, 8, t === 1 ? gold : darkScale);
              const claw = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), t % 2 === 0 ? neonMain : magGlow);
              claw.position.set(-1.35, 0.12 - t * 0.22, s * 0.56);
              armG.add(tent, claw);
              g.add(armG);
              anim.parts.push({ mesh: armG, type: 'sway', phase: t * 1.3 + s });
            }
          });

          // Colossal Dual-Layer Planetary Ring + 8 Orbiting Devoured Mini-Planets / Star Shards
          const starRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.048, 8, 48), gold);
          starRing1.position.set(0.32, 1.82, 0);
          const starRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.032, 8, 44), magGlow);
          starRing2.position.set(0.32, 1.82, 0);
          g.add(starRing1, starRing2);
          anim.parts.push({ mesh: starRing1, type: 'spinXY', speed: 0.9 }, { mesh: starRing2, type: 'spinXY', speed: -1.4 });
          for (let pl = 0; pl < 8; pl++) {
            const pCol = pl % 3 === 0 ? neonMain : (pl % 3 === 1 ? cyanGlow : magGlow);
            const planet = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11 + (pl % 3) * 0.035, 1), pCol);
            g.add(planet);
            anim.parts.push({ mesh: planet, type: 'orbit', rad: 1.65 + (pl % 2) * 0.26, y: 1.82 + (pl % 3 - 1) * 0.45, phase: (pl * Math.PI * 2) / 8, speed: 1.15 });
          }
        }

        g.position.set(2.55, 0, 0);
        g.scale.setScalar(anim.baseScale);
        scene.add(g);
        monsterGroup = g;
        monsterAnimData = anim;
      }

      function renderFrame(opts) {
        const { wrap, overlayCanvas, w, h, now, boss, rushTierObj, zone, zoneIdx = 0, accentMain, buffTheme, ocActive, monster, activeGuards, screenFxOn, inHitStop } = opts;
        if (!ensureInit(wrap, overlayCanvas)) return false;

        // Resize WebGL renderer only when dimensions change
        if (w > 0 && h > 0 && (w !== lastW || h !== lastH)) {
          lastW = w; lastH = h;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        }

        // Sync Sky / Fog / Lighting Colors with Zone & Boss / Buff theme
        const skyHex = boss ? '#14030b' : (buffTheme === 'overload' ? '#16040e' : (buffTheme === 'hacker' ? '#120b02' : (buffTheme === 'overclock' ? '#03101d' : zone.top)));
        scene.background.set(skyHex);
        scene.fog.color.set(skyHex);
        const accC = hexColor(accentMain);
        rimLight.color.copy(accC);
        hemiLight.color.copy(accC);
        moonCoreMat.color.copy(accC);
        moonRingMat.color.copy(accC);
        horizonRailMat.color.copy(accC);

        // Animate Moon Orbital Rings
        if (moonGroup && moonGroup.userData.outerRing) {
          moonGroup.userData.outerRing.rotation.z = -now * 0.45;
          moonGroup.userData.innerRing.rotation.z = now * 0.72;
          moonGroup.userData.innerRing.rotation.x = Math.sin(now * 0.5) * 0.4;
        }

        // Scroll 3D Parallax City & Neon Grid Floor
        const spdMult = ocActive ? 2.6 : 1.0;
        const dtStep = (inHitStop ? 0.005 : 0.016) * spdMult;
        for (let i = 0; i < cityTowers.length; i++) {
          const ct = cityTowers[i];
          ct.group.position.x -= ct.speed * dtStep;
          if (ct.group.position.x < -ct.span / 2) ct.group.position.x += ct.span;
          if (ct.idx % 3 === 0) ct.stripMat.color.copy(accC);
        }
        for (let i = 0; i < gridLines.length; i++) {
          const gl = gridLines[i];
          gl.mesh.position.x -= 2.4 * dtStep;
          if (gl.mesh.position.x < -14) gl.mesh.position.x += 28;
        }

        // Switch & Animate 5-Zone 3D Landmarks & Weather
        const activeZ = Math.max(0, Math.min(4, zoneIdx | 0));
        for (let z = 0; z < zoneSceneGroups.length; z++) {
          zoneSceneGroups[z].visible = (z === activeZ);
        }
        for (let i = 0; i < zoneAnimItems.length; i++) {
          const it = zoneAnimItems[i];
          if (it.zone !== activeZ) continue;
          if (it.type === 'rain') {
            it.mesh.position.y -= it.speed * dtStep;
            it.mesh.position.x -= it.speed * 0.14 * dtStep;
            if (it.mesh.position.y < 0.05) { it.mesh.position.y = 6.2; it.mesh.position.x = -7.5 + ((i * 1.73 + now * 1.9) % 15.0); }
          } else if (it.type === 'traffic') {
            it.mesh.position.x += it.dir * it.speed * dtStep;
            if (it.dir > 0 && it.mesh.position.x > 13) it.mesh.position.x = -13;
            else if (it.dir < 0 && it.mesh.position.x < -13) it.mesh.position.x = 13;
          } else if (it.type === 'spinY') {
            it.mesh.rotation.y = now * it.speed;
          } else if (it.type === 'pulse') {
            const p = 0.24 + Math.sin(now * 3.5 + it.phase) * 0.16;
            it.mesh.material.opacity = Math.max(0.08, p);
            it.mesh.rotation.y = now * 0.8 + it.phase;
          } else if (it.type === 'rise') {
            it.mesh.position.y += it.speed * dtStep;
            if (it.mesh.position.y > it.maxY) it.mesh.position.y = 0.2;
          } else if (it.type === 'floatRock') {
            it.mesh.position.y = it.baseY + Math.sin(now * 1.6 + it.phase) * 0.24;
            it.mesh.rotation.y = now * 0.45 + it.phase;
            it.mesh.rotation.x = Math.sin(now * 0.7 + it.phase) * 0.2;
          }
        }

        // Rebuild Samurai 3D Rig only if equipped gear changed
        const gSig = ['weapon', 'helmet', 'armor', 'aura'].map(k => (state.game.equipped && state.game.equipped[k]) || '').join('|');
        if (!samuraiRig || samuraiGearSig !== gSig) {
          samuraiGearSig = gSig;
          buildSamurai3D();
        }

        // Animate 3D Articulated Samurai
        if (samuraiRig) {
          const atk = Math.max(0, Math.min(1, swordSwing || 0));
          const dashPeak = atk > 0.03 ? Math.pow(Math.sin(atk * Math.PI), 0.75) : 0;
          const slashProg = atk > 0.03 ? (1 - atk) : 0;
          const easeOutExpo = slashProg > 0 ? (1 - Math.pow(2, -9 * slashProg)) : 0;
          const breath = Math.sin(now * 3.8);

          samuraiRig.root.position.x = -2.15 + dashPeak * 1.48;
          samuraiRig.body.position.y = 0.92 - dashPeak * 0.14 + breath * 0.03;

          // Athletic lunge legs
          samuraiRig.frontLeg.hip.rotation.z = 0.25 + dashPeak * 0.55;
          samuraiRig.frontLeg.shinPivot.rotation.z = -0.25 - dashPeak * 0.50;
          samuraiRig.backLeg.hip.rotation.z = -0.28 - dashPeak * 0.58;
          samuraiRig.backLeg.shinPivot.rotation.z = -0.15 - dashPeak * 0.25;

          // Torso forward lean & kinetic slash twist
          samuraiRig.torso.rotation.z = -0.10 - dashPeak * 0.34;
          samuraiRig.torso.rotation.y = atk > 0.03 ? (slashComboDir > 0 ? (-0.45 + easeOutExpo * 1.05) : (0.45 - easeOutExpo * 1.05)) : (breath * 0.05);
          samuraiRig.coatTail.rotation.z = -0.45 - dashPeak * 0.65 + Math.sin(now * 7.5) * 0.08;

          // Flowing multi-segment 3D scarf physics
          for (let s = 0; s < samuraiRig.scarfSegs.length; s++) {
            samuraiRig.scarfSegs[s].rotation.z = Math.sin(now * 10 - s * 0.85) * (0.18 - dashPeak * 0.08) + dashPeak * 0.05;
            samuraiRig.scarfSegs[s].rotation.y = Math.cos(now * 6 - s * 0.6) * 0.16;
          }

          // Articulated Sword Arm + Curved Plasma Katana + 3D Blade Smear
          if (atk > 0.03) {
            if (slashComboDir > 0) {
              samuraiRig.swordArm.rotation.z = 1.45 - easeOutExpo * 2.55;
              samuraiRig.katanaPivot.rotation.z = 0.65 - easeOutExpo * 1.25;
            } else {
              samuraiRig.swordArm.rotation.z = -1.15 + easeOutExpo * 2.45;
              samuraiRig.katanaPivot.rotation.z = -0.55 + easeOutExpo * 1.15;
            }
            samuraiRig.smearMesh.visible = atk > 0.20;
            samuraiRig.smearMesh.scale.y = slashComboDir > 0 ? 1 : -1;
          } else {
            samuraiRig.swordArm.rotation.z = -0.35 + breath * 0.06;
            samuraiRig.katanaPivot.rotation.z = 0.72 + breath * 0.05;
            samuraiRig.smearMesh.visible = false;
          }

          if (samuraiRig.wingGroup) {
            samuraiRig.wingGroup.rotation.y = dashPeak * 0.45 + Math.sin(now * 5) * 0.08;
          }
          if (samuraiRig.haloMesh) {
            samuraiRig.haloMesh.position.y = 0.50 + Math.sin(now * 5.2) * 0.05;
            const hs = 1 + Math.sin(now * 4.5) * 0.09;
            samuraiRig.haloMesh.scale.setScalar(hs);
          }
          if (samuraiRig.auraGroup) {
            const ad = samuraiRig.auraGroup.userData;
            const pulse = 1 + Math.sin(now * 3.8) * 0.08;
            if (ad.floorPool) ad.floorPool.scale.setScalar(pulse);
            if (ad.veil) {
              ad.veil.rotation.y = now * 0.95;
              ad.veil.scale.set(pulse, 1 + Math.sin(now * 4.5) * 0.05, pulse);
            }
            if (ad.backGlow) {
              const bs = (2.25 + Math.sin(now * 3.2) * 0.22);
              ad.backGlow.scale.set(bs, bs, 1);
            }
            if (ad.motes) {
              for (let mi = 0; mi < ad.motes.length; mi++) {
                const m = ad.motes[mi];
                const prog = (now * m.speed + m.phase) % 1;
                const ang = m.ang + now * 0.8;
                const r = m.rad * (1 - prog * 0.25);
                m.mesh.position.set(Math.cos(ang) * r, 0.12 + prog * 1.95, Math.sin(ang) * r);
                m.mesh.material.opacity = Math.sin(prog * Math.PI) * 0.85;
              }
            }
            if (ad.orbs) {
              ad.orbs.forEach(o => {
                const a = now * 2.2 + (o.idx * Math.PI * 2) / o.cnt;
                o.mesh.position.set(Math.cos(a) * o.rad, 0.78 + Math.sin(a * 1.6) * 0.32, Math.sin(a) * o.rad);
                o.mesh.rotation.y = now * 3;
              });
            }
          }
          bladeLight.position.set(samuraiRig.root.position.x + 0.9, 1.35, 0.9);
          bladeLight.intensity = 1.4 + dashPeak * 2.2;
        }

        // Sync & Animate Top-4 3D Hero Guard Constructs
        const newGSig = activeGuards.map(hr => `${hr.id}:${state.game.heroAscension[hr.id] || 0}`).join('|');
        if (guardSig !== newGSig) {
          guardSig = newGSig;
          guardRigs.forEach(gr => { scene.remove(gr); disposeObject(gr); });
          guardRigs = activeGuards.map(hr => {
            const rig = buildHeroGuard3D(hr, state.game.heroAscension[hr.id] || 0);
            scene.add(rig);
            return rig;
          });
        }
        const guardSlots3D = [
          [-3.15, 2.35, -0.55],
          [-4.05, 2.72, -0.95],
          [-3.35, 1.32, 0.55],
          [-4.25, 1.68, 0.25]
        ];
        guardRigs.forEach((gr, idx) => {
          const sl = guardSlots3D[idx] || guardSlots3D[0];
          const fp = guardFireTimers[idx] || 0;
          gr.position.set(sl[0] - fp * 0.28, sl[1] + Math.sin(now * 3.8 + idx * 1.45) * 0.12, sl[2]);
          if (gr.userData.id === 'h_01') gr.userData.core.rotation.z = -now * 5.2;
          else if (gr.userData.id === 'h_03' || gr.userData.id === 'h_08') gr.userData.core.rotation.y = now * 2.2;
          else gr.userData.core.rotation.y = Math.sin(now * 2.5 + idx) * 0.25;
          if (gr.userData.ascRing) {
            const gPulse = 1 + Math.sin(now * 4.2 + idx * 1.3) * 0.12;
            gr.userData.ascRing.scale.setScalar(gPulse);
          }
        });

        // Sync & Animate 3D Monster / Big Boss / Colossal Trial Boss
        const isTrial = !!rushTierObj;
        const mKey = isTrial ? `trial|${rushTierObj.tier}|${rushTierObj.color || ''}` : `${monster.id}|${boss ? 1 : 0}|${monster.accent || ''}`;
        if (isTrial) {
          if (rushTierObj.tier !== lastTrialTier) {
            lastTrialTier = rushTierObj.tier;
            trialIntroStart = performance.now();
            trialIntroSlammed = false;
            window._trialIntroTs = trialIntroStart;
            window._trialIntroLabel = rushTierObj.label || (rushTierObj.sprite && rushTierObj.sprite.name) || 'TRIAL BOSS';
            window._trialIntroColor = rushTierObj.color || '#22D3EE';
            playSfx('trial_descend');
          }
        } else {
          lastTrialTier = 0;
          trialIntroStart = 0;
          trialIntroSlammed = false;
        }

        if (!monsterGroup || monsterKey !== mKey) {
          monsterKey = mKey;
          if (isTrial) buildTrialBoss3D(rushTierObj);
          else buildMonster3D(monster, boss, mKey);
        }

        // Compute 2.1-Second Trial Boss Descent Intro Progress (0..1)
        const introDur = 2100;
        const introElapsed = (isTrial && trialIntroStart > 0) ? (performance.now() - trialIntroStart) : introDur;
        const inTrialIntro = isTrial && introElapsed < introDur;
        const introP = inTrialIntro ? Math.max(0, Math.min(1, introElapsed / introDur)) : 1;

        if (monsterGroup && monsterAnimData) {
          const isHit = hitFlash > 0.45;
          const mBreath = 1 + Math.sin(now * (isTrial ? 2.2 : (boss ? 2.8 : 4.2))) * 0.035;
          const sBase = monsterAnimData.baseScale;
          const spawnWarp = isTrial ? 0 : (monsterSpawnAnim || 0);
          let introDropY = 0;
          let introSquash = 1;
          let introStretch = 1;

          if (inTrialIntro) {
            if (introP < 0.28) {
              // Phase 1 (0.0s - 0.59s): Sky pillar charges before descent
              introDropY = 12.5;
            } else if (introP < 0.56) {
              // Phase 2 (0.59s - 1.18s): Accelerating colossal meteor drop from sky
              const dropT = (introP - 0.28) / 0.28;
              introDropY = 12.5 * (1 - dropT * dropT * dropT);
              introStretch = 1 + (1 - dropT) * 0.18;
              introSquash = 1 - (1 - dropT) * 0.12;
            } else {
              // Phase 3 (1.18s - 2.1s): Ground slam impact + heavy recoil settle
              if (!trialIntroSlammed) {
                trialIntroSlammed = true;
                screenShake = Math.max(screenShake || 0, 20);
                playSfx('trial_slam');
              }
              const recT = (introP - 0.56) / 0.44;
              const damp = Math.exp(-recT * 6) * Math.sin(recT * Math.PI * 2.5);
              introSquash = 1 + damp * 0.18;
              introStretch = 1 - damp * 0.14;
            }
          }

          const sx = sBase * (1 / mBreath - (isHit ? 0.06 : 0)) * (1 - spawnWarp * 0.72) * introSquash;
          const sy = sBase * (mBreath + (isHit ? 0.06 : 0)) * (1 + spawnWarp * 0.55) * introStretch;
          monsterGroup.scale.set(Math.max(0.15, sx), sy, sBase * introSquash);
          const baseX = isTrial ? 2.55 : 1.9;
          monsterGroup.position.x = baseX + (monsterRecoil || 0) * (isTrial ? 0.018 : 0.032);
          monsterGroup.position.y = introDropY + (inTrialIntro && introP < 0.56 ? 0 : Math.sin(now * (boss ? 2.5 : 4.0)) * 0.08);
          monsterGroup.rotation.z = -(monsterRecoil || 0) * (isTrial ? 0.008 : 0.014);
          monsterGroup.rotation.y = Math.sin(now * 1.4) * (isTrial ? 0.10 : 0.14);

          // White emissive hit flash on armor materials
          monsterAnimData.hitMats.forEach(mat => {
            mat.emissiveIntensity = isHit ? 1.8 : 0.18;
          });

          // Animate Monster Articulated Parts
          monsterAnimData.parts.forEach(p => {
            if (p.type === 'leg') p.mesh.rotation.z = Math.sin(now * 9 + p.phase) * 0.32;
            else if (p.type === 'sway') p.mesh.rotation.z = Math.sin(now * 4.5 + p.phase) * 0.22;
            else if (p.type === 'spinY') p.mesh.rotation.y = now * p.speed;
            else if (p.type === 'spinX') p.mesh.rotation.x = now * p.speed;
            else if (p.type === 'spinXY') { p.mesh.rotation.x = now * p.speed; p.mesh.rotation.y = now * p.speed * 0.7; }
            else if (p.type === 'flap') p.mesh.rotation.x = p.side * (0.35 + Math.sin(now * p.speed) * 0.32);
            else if (p.type === 'waveY') p.mesh.position.y = p.baseY + Math.sin(now * 4.5 - p.phase) * 0.24;
            else if (p.type === 'orbit') {
              const a = now * p.speed + p.phase;
              p.mesh.position.set(Math.cos(a) * p.rad, p.y + Math.sin(a * 1.5) * 0.22, Math.sin(a) * p.rad);
              p.mesh.rotation.y = now * 3;
            }
          });
        }

        // Boss Volumetric Aura Field, Sky Descent Pillar & Ground Slam Shockwave Ring
        bossFloorRings.visible = boss || isTrial;
        if (bossFloorRings.visible && bossFloorRings.userData) {
          const bCol = rushTierObj ? rushTierObj.color : '#f43f5e';
          const bScale = isTrial ? 1.55 : 1.0;
          const bPulse = (1 + Math.sin(now * 3.4) * 0.08) * bScale;
          bossFloorRings.position.x = isTrial ? 2.55 : 1.9;
          bossFloorRings.userData.bossPoolMat.color.set(bCol);
          bossFloorRings.userData.bossVeil.material.color.set(bCol);
          bossFloorRings.userData.bossVeil.rotation.y = -now * 0.85;
          bossFloorRings.userData.bossVeil.scale.set(bPulse, (1 + Math.sin(now * 4.2) * 0.06) * (isTrial ? 1.35 : 1.0), bPulse);
          bossFloorRings.userData.bossBackGlow.scale.set(3.4 * bPulse, 3.4 * bPulse, 1);
        }
        if (spawnBeamMesh) {
          if (inTrialIntro && introP < 0.72) {
            spawnBeamMesh.visible = true;
            spawnBeamMesh.position.set(2.55, 5.2, 0);
            const bAlpha = introP < 0.56 ? (0.45 + Math.sin(introP * 24) * 0.25) : (1 - (introP - 0.56) / 0.16) * 0.9;
            const bRad = introP < 0.56 ? (1.6 + introP * 2.4) : (3.4 + (introP - 0.56) * 6.0);
            spawnBeamMesh.material.opacity = Math.max(0, bAlpha);
            spawnBeamMesh.material.color.set(rushTierObj.color || '#22d3ee');
            spawnBeamMesh.scale.set(bRad, 1.8, bRad);
          } else {
            spawnBeamMesh.visible = monsterSpawnAnim > 0.03;
            if (spawnBeamMesh.visible) {
              spawnBeamMesh.position.set(1.9, 3.6, 0);
              spawnBeamMesh.material.opacity = monsterSpawnAnim * 0.65;
              spawnBeamMesh.material.color.set(monster.accent || '#22d3ee');
              spawnBeamMesh.scale.set(0.3 + monsterSpawnAnim * 0.9, 1, 0.3 + monsterSpawnAnim * 0.9);
            }
          }
        }
        if (trialShockRing) {
          if (inTrialIntro && introP >= 0.56) {
            const st = (introP - 0.56) / 0.44;
            trialShockRing.visible = true;
            trialShockRing.material.color.set(rushTierObj.color || '#22d3ee');
            trialShockRing.material.opacity = Math.max(0, (1 - st) * 0.92);
            const sr = 0.8 + st * 6.8;
            trialShockRing.scale.set(sr, sr, 1);
          } else {
            trialShockRing.visible = false;
          }
        }

        // Dynamic Impact Flash PointLight
        const slamFlash = (inTrialIntro && introP >= 0.56 && introP < 0.74) ? (1 - (introP - 0.56) / 0.18) * 12 : 0;
        impactLight.intensity = Math.max(slamFlash, hitFlash > 0.05 ? hitFlash * 5.2 : 0);
        impactLight.color.set(slamFlash > 0 ? '#ffffff' : (hitFlash > 0.7 ? '#fde047' : accentMain));

        // Dynamic 2.5D Camera Choreography (Smooth Zoom-Out for Colossal Trial Bosses + 2s Intro Sweep!)
        curTrialCamBlend += ((isTrial ? 1 : 0) - curTrialCamBlend) * (inTrialIntro ? 0.10 : 0.06);
        const aspect = Math.max(1.0, w / Math.max(1, h));
        const aspectZ = aspect < 1.55 ? (9.8 * 1.55 / aspect) : 9.8;
        const bossZ = (!isTrial && boss) ? 0.65 : 0;
        const introExtraZ = inTrialIntro ? Math.sin(introP * Math.PI) * 1.45 : 0;
        const trialZ = curTrialCamBlend * 4.15 + introExtraZ;
        const punch = screenFxOn ? cameraImpulse3D : 0;
        const shakeX = (screenFxOn && screenShake > 0.2) ? (Math.random() - 0.5) * screenShake * 0.045 : 0;
        const shakeY = (screenFxOn && screenShake > 0.2) ? (Math.random() - 0.5) * screenShake * 0.045 : 0;

        camera.position.x = Math.sin(now * 0.65) * 0.22 + curTrialCamBlend * 0.45 + punch * 0.55 + shakeX;
        camera.position.y = 2.25 + (boss ? 0.16 : 0) + curTrialCamBlend * 0.52 + (inTrialIntro && introP < 0.56 ? (0.56 - introP) * 1.1 : 0) + Math.cos(now * 0.8) * 0.08 - punch * 0.25 + shakeY;
        camera.position.z = aspectZ + bossZ + trialZ - punch * 1.65;
        camera.lookAt(
          0.10 + curTrialCamBlend * 0.58 + punch * 0.55,
          1.30 + (boss ? 0.12 : 0) + curTrialCamBlend * 0.88 + (inTrialIntro && introP < 0.56 ? (0.56 - introP) * 2.2 : 0),
          0
        );
        camera.rotation.z += punch * 0.06;
        if (cameraImpulse3D > 0.01) cameraImpulse3D *= 0.86;
        else cameraImpulse3D = 0;

        renderer.render(scene, camera);
        return true;
      }

      function hide() {
        if (renderer && renderer.domElement) renderer.domElement.style.display = 'none';
        enabled = false;
      }

      return { renderFrame, hide, isEnabled: () => enabled };
    })();

    // Helper: Draw a needle-sharp tapered crescent blade ribbon (Katana ZERO style, zero shadowBlur)
