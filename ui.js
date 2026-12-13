// ui.js — Lobby UI, Shop, Roster, Maps, Online Rooms, Friends, Tutorial & Combat HUD Controller
(function (global) {
  'use strict';

  const DF = global.DF;
  let appBooted = false;
  let actions = {};

  function safeInvoke(name) {
    try {
      if (!appBooted && document.readyState !== 'loading') {
        bootApp();
      }
      if (actions[name]) actions[name]();
    } catch (e) { }
  }

  global.dfPlayNow = () => safeInvoke('playNow');
  global.dfEnterArena = () => safeInvoke('enterArena');
  global.dfOpenCampaign = () => safeInvoke('openCampaign');
  global.dfStartSurvival = () => safeInvoke('startSurvival');
  global.dfOpenFighters = () => safeInvoke('openFighters');
  global.dfOpenArenas = () => safeInvoke('openArenas');
  global.dfStartTutorial = () => safeInvoke('startTutorial');

  function bootApp() {
    if (appBooted) return;
    appBooted = true;

    const canvas = document.getElementById('game-canvas');
    const engine = new DF.GameEngine2D(canvas);
    const net = new DF.NetworkManager();

    // Ensure default player state (KJ style, Classic White skin, 500 Coins) on first load
    if (!net.profile.selectedFighter) net.profile.selectedFighter = 'kj';
    if (!net.profile.cosmetics) net.profile.cosmetics = { bodyColor: 'classic_white', head: null, neck: null, coat: null };
    if (!net.profile.cosmetics.bodyColor) net.profile.cosmetics.bodyColor = 'classic_white';
    if (typeof net.profile.coins !== 'number') net.profile.coins = 500;

    let selectedMode = 'campaign'; // 'campaign' | 'survival' | 'ai' | 'tutorial' | 'local1v1' | 'online'
    let selectedDiff = 'noob';
    let selectedEnemyFighter = 'samurai';
    let activeShopTab = 'all';
    let lastMatchConfig = null;
    let onlineSyncInterval = null;

    function pokiCall(method) {
      try {
        if (typeof global.PokiSDK !== 'undefined' && global.PokiSDK && typeof global.PokiSDK[method] === 'function') {
          return global.PokiSDK[method]();
        }
      } catch (e) { }
      return undefined;
    }

    const $ = (id) => document.getElementById(id);

    // =========================================================
    // TOASTS & FLOATING DAMAGE POPUPS
    // =========================================================
    function showToast(title, msg, kind = 'info', actions = []) {
      const container = $('toast-container');
      const card = document.createElement('div');
      card.className = 'toast-card ' + kind;
      card.innerHTML = `<div class="toast-title">${title}</div><div class="toast-msg">${msg}</div>`;
      if (actions.length) {
        const actRow = document.createElement('div');
        actRow.className = 'toast-actions';
        actions.forEach(a => {
          const btn = document.createElement('button');
          btn.className = 'mini-btn';
          btn.textContent = a.label;
          btn.onclick = () => { a.onClick(); card.remove(); };
          actRow.appendChild(btn);
        });
        card.appendChild(actRow);
      }
      container.appendChild(card);
      setTimeout(() => { if (card.parentNode) card.remove(); }, 5500);
    }

    function spawnDamagePopup(x, y, text, color, crit, extraClass) {
      const container = $('combat-popups');
      if (!container || x < 0 || x > window.innerWidth || y < 0 || y > window.innerHeight) return;
      const el = document.createElement('div');
      el.className = 'dmg-popup' + (crit ? ' crit' : '') + (extraClass ? ' ' + extraClass : '');
      el.style.left = x + 'px';
      el.style.top = y + 'px';
      el.style.color = color || '#ffffff';
      el.textContent = text;
      container.appendChild(el);
      setTimeout(() => el.remove(), 860);
    }

    // =========================================================
    // DRAWER MANAGEMENT
    // =========================================================
    function openDrawer(name) {
      engine.sound.playClick();
      document.querySelectorAll('.drawer').forEach(d => d.classList.add('hidden'));
      const target = $('drawer-' + name);
      if (target) {
        $('drawer-backdrop').classList.remove('hidden');
        target.classList.remove('hidden');
      }
      if (name === 'campaign') renderCampaignDrawer();
      if (name === 'fighters') renderFightersDrawer();
      if (name === 'shop') renderShopDrawer();
      if (name === 'maps') renderMapsDrawer();
      if (name === 'friends') renderFriendsDrawer();
      if (name === 'rooms') renderRoomsDrawer();
      if (name === 'settings') {
        $('account-name-input').value = net.profile.name;
        $('account-email-input').value = net.profile.email || '';
      }
    }

    function closeAllDrawers() {
      $('drawer-backdrop').classList.add('hidden');
      document.querySelectorAll('.drawer').forEach(d => d.classList.add('hidden'));
    }

    $('drawer-backdrop').addEventListener('click', closeAllDrawers);
    document.querySelectorAll('[data-close-drawer]').forEach(btn => {
      btn.addEventListener('click', () => {
        engine.sound.playClick();
        closeAllDrawers();
      });
    });

    document.querySelectorAll('.dock-btn[data-drawer]').forEach(btn => {
      btn.removeAttribute('onclick');
      btn.addEventListener('click', () => openDrawer(btn.dataset.drawer));
    });

    $('btn-open-maps-inline').addEventListener('click', () => openDrawer('maps'));
    $('btn-toggle-friends').addEventListener('click', () => openDrawer('friends'));
    $('btn-open-settings').addEventListener('click', () => openDrawer('settings'));
    $('btn-open-account').addEventListener('click', () => openDrawer('settings'));

    actions.openCampaign = () => openDrawer('campaign');
    actions.startSurvival = () => {
      engine.sound.playClick();
      launchSurvivalMode();
    };
    actions.openFighters = () => openDrawer('fighters');
    actions.openArenas = () => openDrawer('maps');

    $('btn-open-campaign').removeAttribute('onclick');
    $('btn-open-campaign').addEventListener('click', actions.openCampaign);
    $('btn-start-survival').removeAttribute('onclick');
    $('btn-start-survival').addEventListener('click', actions.startSurvival);
    $('btn-vip-top').addEventListener('click', () => {
      openDrawer('shop');
    });

    // =========================================================
    // PROFILE & LOBBY HUD REFRESH
    // =========================================================
    function refreshLobbyHUD() {
      const p = net.profile;
      const rank = net.getRank();
      const fighter = DF.getFighterById(p.selectedFighter);
      const arena = DF.getArenaById(p.selectedMap);
      const bodyCol = DF.getBodyColorById(p.cosmetics.bodyColor);

      $('hud-player-name').textContent = p.name;
      $('hud-player-id').textContent = p.playerId;
      $('hud-avatar-badge').textContent = p.name.slice(0, 2).toUpperCase();
      $('hud-rank-badge').textContent = rank.name;
      $('hud-rank-badge').className = 'rank-badge ' + rank.cls;
      $('hud-rank-rp').textContent = p.rp.toLocaleString() + ' RP';
      $('hud-coins').textContent = p.coins.toLocaleString();
      $('hud-gems').textContent = p.gems.toLocaleString();
      $('hud-best-wave').textContent = p.bestSurvivalWave || 0;
      $('hud-vip-text').textContent = p.isVip ? 'VIP ACTIVE ✓' : `VIP ${DF.VIP_PASS.priceCoins.toLocaleString()} ◈`;
      $('btn-vip-top').classList.toggle('active', !!p.isVip);
      $('friends-online-count').textContent = p.friends.filter(f => f.online).length;
      $('friends-my-id').textContent = p.playerId;

      $('lobby-fighter-tag').textContent = fighter.tierLabel;
      $('lobby-fighter-name').textContent = fighter.name;
      $('lobby-fighter-awakening').textContent = 'Awakening: ' + fighter.awakeningName;

      const equippedWear = [p.cosmetics.head, p.cosmetics.neck, p.cosmetics.coat]
        .filter(Boolean)
        .map(id => (DF.WEARABLES.find(w => w.id === id) || {}).name)
        .filter(Boolean);
      $('lobby-cosmetics-summary').textContent =
        `Skin: ${bodyCol.name} • ${equippedWear.length ? equippedWear.join(', ') : fighter.weaponLabel}`;

      $('lobby-map-name').textContent = arena.name;
      $('lobby-map-sub').textContent = arena.sub;

      // Skill preview strip at bottom of lobby
      const strip = $('lobby-skill-strip');
      strip.innerHTML = '';
      fighter.skills.forEach((sk, idx) => {
        const chip = document.createElement('div');
        chip.className = 'sp-chip';
        chip.innerHTML = `<kbd>${idx + 1}</kbd><span>${sk.icon} ${sk.name}</span>`;
        strip.appendChild(chip);
      });

      // Update Mode CTA label
      updateModeControlsUI();
      if (engine.mode === 'lobby') {
        engine.updateShowcaseFighter(p.selectedFighter, p.cosmetics);
      }
    }

    function updateModeControlsUI() {
      const showAI = selectedMode === 'ai';
      $('ai-diff-row').classList.toggle('hidden', !showAI);
      $('ai-enemy-row').classList.toggle('hidden', !showAI && selectedMode !== 'local1v1');

      if (selectedMode === 'campaign') {
        const nextSt = net.profile.campaign.unlockedStage || 1;
        $('play-cta-text').textContent = `PLAY STAGE ${nextSt}`;
        $('play-cta-sub').textContent = 'طور المراحل • 20 STAGES + BOSSES';
      } else if (selectedMode === 'survival') {
        $('play-cta-text').textContent = 'START SURVIVAL';
        $('play-cta-sub').textContent = `ENDLESS WAVES • BEST: WAVE ${net.profile.bestSurvivalWave || 0}`;
      } else if (selectedMode === 'tutorial') {
        $('play-cta-text').textContent = 'START TUTORIAL';
        $('play-cta-sub').textContent = 'دليل المبتدئ • 8 STEP INTERACTIVE GUIDE';
      } else if (selectedMode === 'local1v1') {
        $('play-cta-text').textContent = 'LOCAL 1v1 DUEL';
        $('play-cta-sub').textContent = 'SAME KEYBOARD • 200 HP';
      } else if (selectedMode === 'online') {
        $('play-cta-text').textContent = 'OPEN ROOM BROWSER';
        $('play-cta-sub').textContent = '1v1 / 2v2 MULTI-ROOM ONLINE';
      } else {
        $('play-cta-text').textContent = 'ENTER ARENA';
        $('play-cta-sub').textContent = `VS AI (${selectedDiff.toUpperCase()} MODE) • 200 HP`;
      }
    }

    // Populate enemy & room map selectors
    function populateSelects() {
      const enemySel = $('enemy-fighter-select');
      enemySel.innerHTML = '';
      DF.FIGHTERS.forEach(f => {
        const opt = document.createElement('option');
        opt.value = f.id;
        opt.textContent = `${f.name} (${f.title})`;
        if (f.id === selectedEnemyFighter) opt.selected = true;
        enemySel.appendChild(opt);
      });
      enemySel.onchange = () => { selectedEnemyFighter = enemySel.value; };

      const roomMapSel = $('room-create-map');
      roomMapSel.innerHTML = '';
      DF.ARENAS.forEach(a => {
        const opt = document.createElement('option');
        opt.value = a.id;
        opt.textContent = a.name;
        if (a.id === net.profile.selectedMap) opt.selected = true;
        roomMapSel.appendChild(opt);
      });
    }

    // Mode & AI Difficulty Listeners
    document.querySelectorAll('#mode-selector .mode-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        engine.sound.playClick();
        document.querySelectorAll('#mode-selector .mode-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedMode = btn.dataset.mode;
        updateModeControlsUI();
      });
    });

    document.querySelectorAll('#ai-diff-row .diff-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        engine.sound.playClick();
        document.querySelectorAll('#ai-diff-row .diff-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedDiff = btn.dataset.diff;
        updateModeControlsUI();
      });
    });

    // =========================================================
    // CAMPAIGN 20 STAGES DRAWER
    // =========================================================
    function renderCampaignDrawer() {
      const grid = $('campaign-grid');
      grid.innerHTML = '';
      const unlockedMax = net.profile.campaign.unlockedStage || 1;
      const starsMap = net.profile.campaign.stars || {};

      DF.CAMPAIGN_STAGES.forEach(st => {
        const isUnlocked = st.stage <= unlockedMax;
        const stars = starsMap[st.stage] || 0;
        const starStr = stars > 0 ? ('★'.repeat(stars) + '☆'.repeat(3 - stars)) : '☆☆☆';
        const card = document.createElement('div');
        card.className = 'stage-card' + (st.isBoss ? ' boss' : '') + (!isUnlocked ? ' locked' : '');
        card.innerHTML = `
          <div class="st-top">
            <span class="st-num">STAGE ${st.stage} • ${st.arc.toUpperCase()}</span>
            ${st.isBoss ? `<span class="st-boss-tag">${st.isBoss}</span>` : (!isUnlocked ? '<span>🔒</span>' : '')}
          </div>
          <div class="st-title">${st.title}</div>
          <div class="st-obj">${st.objective}</div>
          <div class="st-bottom">
            <span class="st-stars">${isUnlocked ? starStr : 'LOCKED'}</span>
            <span class="st-reward">+${st.rewardCoins} ◈</span>
          </div>
        `;
        if (isUnlocked) {
          card.onclick = () => {
            engine.sound.playClick();
            closeAllDrawers();
            launchCampaignStage(st.stage);
          };
        }
        grid.appendChild(card);
      });
    }

    // =========================================================
    // FIGHTERS ROSTER DRAWER (5 FREE + 3 COIN UNLOCKABLE)
    // =========================================================
    function renderFightersDrawer() {
      const grid = $('fighters-grid');
      grid.innerHTML = '';
      DF.FIGHTERS.forEach(f => {
        const unlocked = net.isFighterUnlocked(f.id);
        const card = document.createElement('div');
        card.className = 'fighter-card' + (net.profile.selectedFighter === f.id ? ' selected' : '');
        card.innerHTML = `
          <div class="fc-top">
            <span class="fc-tier ${f.tier}">${f.coinPrice ? (unlocked ? 'UNLOCKED ✓' : 'SPECIAL') : 'FREE STARTER'}</span>
            ${f.coinPrice && !unlocked
            ? `<span class="fc-price-pill">${f.coinPrice.toLocaleString()} ◈</span>`
            : `<span class="fc-dot" style="background:${f.auraColor};box-shadow:0 0 10px ${f.auraColor}"></span>`}
          </div>
          <div class="fc-name">${f.name}</div>
          <div class="fc-sub">${f.title} • ${f.weaponLabel}</div>
        `;
        card.onclick = () => {
          if (!unlocked) {
            const res = net.unlockFighterWithCoins(f.id);
            if (res.ok) {
              engine.sound.playAwaken();
              showToast('FIGHTER UNLOCKED!', `${f.name} unlocked for ${f.coinPrice.toLocaleString()} Coins and equipped!`);
              renderFightersDrawer();
              refreshLobbyHUD();
            } else {
              engine.sound.playClick();
              showToast('NOT ENOUGH COINS', res.msg);
            }
            return;
          }
          engine.sound.playClick();
          net.profile.selectedFighter = f.id;
          net.saveProfile();
          renderFightersDrawer();
          refreshLobbyHUD();
        };
        grid.appendChild(card);
      });

      const active = DF.getFighterById(net.profile.selectedFighter);
      const pane = $('fighter-detail-pane');
      pane.innerHTML = `
        <div class="fd-title" style="color:${active.auraColor}">${active.name} — ${active.title}</div>
        <div class="fd-desc">${active.desc}</div>
        <div class="fd-section">BASE SKILLS (1, 2, 3, 4)</div>
        ${active.skills.map((s, i) => `
          <div class="fd-skill-row">
            <kbd>${i + 1}</kbd><span>${s.icon}</span><strong>${s.name}</strong>
            <span class="fd-skill-dmg">${s.dmg} DMG</span>
          </div>
        `).join('')}
        <div class="fd-section">AWAKENING [G • 15s • 3X POWER]: ${active.awakeningName}</div>
        ${active.awakenedSkills.map((s, i) => `
          <div class="fd-skill-row">
            <kbd>${i + 1}</kbd><span>${s.icon}</span><strong>${s.name}</strong>
            <span class="fd-skill-dmg">${s.dmg} DMG</span>
          </div>
        `).join('')}
      `;
    }

    // =========================================================
    // VIP & COSMETICS STORE DRAWER (COIN-BASED UNLOCKS)
    // =========================================================
    document.querySelectorAll('.shop-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        engine.sound.playClick();
        document.querySelectorAll('.shop-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        activeShopTab = tab.dataset.shoptab;
        renderShopDrawer();
      });
    });

    $('btn-clear-cosmetics').addEventListener('click', () => {
      engine.sound.playClick();
      net.profile.cosmetics.head = null;
      net.profile.cosmetics.neck = null;
      net.profile.cosmetics.coat = null;
      net.saveProfile();
      renderShopDrawer();
      refreshLobbyHUD();
    });

    function renderShopDrawer() {
      const banner = $('shop-vip-banner');
      if (net.profile.isVip) {
        banner.innerHTML = `
          <div>
            <h3>👑 VIP COSMETICS BUNDLE ACTIVE</h3>
            <p>All VIP Body Colors (Void Black, Crimson, Electric Yellow, Galaxy, Royal Gold) &amp; VIP Accessories are unlocked!</p>
          </div>
          <span class="equipped-tag" style="font-weight:900">✓ ACTIVE</span>
        `;
      } else {
        banner.innerHTML = `
          <div>
            <h3>👑 VIP COSMETICS BUNDLE — ${DF.VIP_PASS.priceCoins.toLocaleString()} ◈ COINS</h3>
            <p>Unlock all VIP Colors &amp; Accessories at once, or buy individual items below with Coins earned from Stages, Survival &amp; Battles!</p>
          </div>
          <button class="action-btn primary" id="btn-buy-vip-banner">UNLOCK ALL (${DF.VIP_PASS.priceCoins.toLocaleString()} ◈)</button>
        `;
        $('btn-buy-vip-banner').onclick = () => {
          const res = net.unlockVipPassWithCoins();
          if (res.ok) {
            engine.sound.playAwaken();
            showToast('VIP BUNDLE UNLOCKED!', 'All VIP Colors & Accessories are now unlocked!');
            renderShopDrawer();
            refreshLobbyHUD();
          } else {
            engine.sound.playClick();
            showToast('NOT ENOUGH COINS', res.msg);
          }
        };
      }

      const grid = $('shop-grid');
      grid.innerHTML = '';
      const cos = net.profile.cosmetics;

      if (activeShopTab === 'all' || activeShopTab === 'colors') {
        DF.BODY_COLORS.forEach(c => {
          const equipped = cos.bodyColor === c.id;
          const unlocked = net.isColorUnlocked(c);
          const locked = !unlocked;
          const card = document.createElement('div');
          card.className = 'shop-card' + (equipped ? ' equipped' : '');
          card.innerHTML = `
            ${c.requiresVip ? `<div class="vip-badge">${unlocked ? 'VIP ✓' : `${c.priceCoins} ◈`}</div>` : ''}
            <div class="shop-swatch" style="background:${c.swatchBg}"></div>
            <div class="shop-name">${c.name}</div>
            <div class="shop-sub">${c.sub}</div>
            <div class="shop-price-row">
              <span class="${c.requiresVip ? 'st-reward' : 'price-free'}">${c.requiresVip ? (locked ? `${c.priceCoins} COINS` : 'UNLOCKED') : 'FREE STARTER'}</span>
              <span class="${equipped ? 'equipped-tag' : ''}">${locked ? `🔒 BUY (${c.priceCoins} ◈)` : (equipped ? '✓ EQUIPPED' : 'EQUIP')}</span>
            </div>
          `;
          card.onclick = () => {
            if (locked) {
              const res = net.unlockColorWithCoins(c);
              if (res.ok) {
                engine.sound.playAwaken();
                showToast('COLOR UNLOCKED!', `${c.name} unlocked and equipped!`);
                renderShopDrawer();
                refreshLobbyHUD();
              } else {
                engine.sound.playClick();
                showToast('NOT ENOUGH COINS', res.msg);
              }
              return;
            }
            engine.sound.playClick();
            net.profile.cosmetics.bodyColor = c.id;
            net.saveProfile();
            renderShopDrawer();
            refreshLobbyHUD();
          };
          grid.appendChild(card);
        });
      }

      if (activeShopTab === 'all' || activeShopTab === 'wearables') {
        DF.WEARABLES.forEach(w => {
          const equipped = cos[w.slot] === w.id;
          const unlocked = net.isWearableUnlocked(w);
          const stageLocked = !!w.stageUnlock && !unlocked;
          const coinLocked = !w.stageUnlock && !unlocked;
          const locked = stageLocked || coinLocked;
          const card = document.createElement('div');
          card.className = 'shop-card' + (equipped ? ' equipped' : '');
          card.innerHTML = `
            ${w.requiresVip ? `<div class="vip-badge">${unlocked ? 'VIP ✓' : `${w.priceCoins} ◈`}</div>` : ''}
            <div class="shop-swatch" style="background:rgba(255,255,255,0.06)">${w.icon}</div>
            <div class="shop-name">${w.name}</div>
            <div class="shop-sub">${w.sub}</div>
            <div class="shop-price-row">
              <span class="${locked ? 'st-reward' : 'price-free'}">${stageLocked ? 'STAGE 10 BOSS' : (w.requiresVip ? (coinLocked ? `${w.priceCoins} COINS` : 'UNLOCKED') : 'FREE')}</span>
              <span class="${equipped ? 'equipped-tag' : ''}">${coinLocked ? `🔒 BUY (${w.priceCoins} ◈)` : (stageLocked ? '🔒 STAGE 10' : (equipped ? '✓ EQUIPPED' : 'EQUIP'))}</span>
            </div>
          `;
          card.onclick = () => {
            if (coinLocked) {
              const res = net.unlockWearableWithCoins(w);
              if (res.ok) {
                engine.sound.playAwaken();
                showToast('ACCESSORY UNLOCKED!', `${w.name} unlocked and equipped!`);
                renderShopDrawer();
                refreshLobbyHUD();
              } else {
                engine.sound.playClick();
                showToast('NOT ENOUGH COINS', res.msg);
              }
              return;
            }
            engine.sound.playClick();
            if (stageLocked) {
              showToast('CAMPAIGN REWARD', 'Defeat Stage 10 Boss (Blade Phantom Samurai) to unlock the Samurai Straw Hat!');
              return;
            }
            net.profile.cosmetics[w.slot] = equipped ? null : w.id;
            net.saveProfile();
            renderShopDrawer();
            refreshLobbyHUD();
          };
          grid.appendChild(card);
        });
      }
    }

    // =========================================================
    // 8 INTERACTIVE 3D MAPS SELECTOR
    // =========================================================
    function renderMapsDrawer() {
      const grid = $('maps-grid');
      grid.innerHTML = '';
      DF.ARENAS.forEach(a => {
        const card = document.createElement('div');
        card.className = 'map-card' + (net.profile.selectedMap === a.id ? ' selected' : '');
        card.innerHTML = `
          <div class="map-banner" style="background:${a.bannerBg}">
            <span class="map-tag">${a.tag}</span>
          </div>
          <div class="map-info">
            <div class="map-title">${a.name}</div>
            <div class="map-desc">${a.sub}</div>
          </div>
        `;
        card.onclick = () => {
          engine.sound.playClick();
          net.profile.selectedMap = a.id;
          net.saveProfile();
          renderMapsDrawer();
          refreshLobbyHUD();
        };
        grid.appendChild(card);
      });
    }

    // =========================================================
    // FRIENDS LIST & 1V1 INVITES
    // =========================================================
    function renderFriendsDrawer() {
      const list = $('friends-list');
      list.innerHTML = '';
      net.profile.friends.forEach(f => {
        const row = document.createElement('div');
        row.className = 'friend-row';
        row.innerHTML = `
          <div class="friend-info">
            <strong>${f.name} <small style="display:inline">(${f.id})</small></strong>
            <small class="${f.online ? 'status-online' : ''}">${f.online ? '● Online' : '○ Offline'} • ${f.rank}</small>
          </div>
          <button class="mini-btn">INVITE 1v1</button>
        `;
        row.querySelector('button').onclick = () => {
          engine.sound.playClick();
          net.send1v1Invite(f.id);
        };
        list.appendChild(row);
      });
    }

    $('btn-add-friend').addEventListener('click', () => {
      const res = net.addFriend($('friend-search-input').value);
      if (res.ok) {
        $('friend-search-input').value = '';
        renderFriendsDrawer();
        refreshLobbyHUD();
        showToast('FRIEND ADDED', `${res.friend.name} (${res.friend.id}) added to Friends List.`);
      } else {
        showToast('FRIENDS', res.msg);
      }
    });

    // =========================================================
    // MULTI-ROOM ONLINE BROWSER (1v1 / 2v2)
    // =========================================================
    function renderRoomsDrawer() {
      const list = $('public-rooms-list');
      list.innerHTML = '';
      if (!net.publicRooms.length) {
        list.innerHTML = '<div class="hint-text">No public rooms active right now. Create a 1v1 or 2v2 room on the left!</div>';
      } else {
        net.publicRooms.forEach(r => {
          const map = DF.getArenaById(r.mapId);
          const row = document.createElement('div');
          row.className = 'room-row';
          row.innerHTML = `
            <div class="room-row-info">
              <strong>[${r.code}] ${r.name}</strong>
              <small>${r.format.toUpperCase()} • ${map.name} • ${(r.players || []).length}/${r.maxPlayers} Players</small>
            </div>
            <button class="mini-btn">JOIN</button>
          `;
          row.querySelector('button').onclick = () => {
            const res = net.joinRoomByCode(r.code);
            if (!res.ok) showToast('ROOM ERROR', res.msg);
            renderRoomsDrawer();
          };
          list.appendChild(row);
        });
      }

      const activeBox = $('active-room-panel');
      if (net.activeRoom) {
        const ar = net.activeRoom;
        activeBox.classList.remove('hidden');
        $('active-room-code').textContent = ar.code;
        $('active-room-title').textContent = ar.name;
        $('active-room-meta').textContent = `Format: ${ar.format.toUpperCase()} • Visibility: ${ar.visibility.toUpperCase()} • Map: ${DF.getArenaById(ar.mapId).name}`;
        const slotsEl = $('active-room-slots');
        slotsEl.innerHTML = '';
        for (let i = 0; i < ar.maxPlayers; i++) {
          const pl = ar.players[i];
          const div = document.createElement('div');
          div.className = 'room-slot';
          div.innerHTML = pl
            ? `<strong>Team ${pl.team + 1}:</strong> ${pl.name} (${DF.getFighterById(pl.fighterId).name})`
            : `<span style="color:#64748b">Empty Slot (Bot / Player)</span>`;
          slotsEl.appendChild(div);
        }
      } else {
        activeBox.classList.add('hidden');
      }
    }

    $('btn-create-room').addEventListener('click', () => {
      engine.sound.playClick();
      const room = net.createRoom({
        name: $('room-create-name').value,
        format: $('room-create-format').value,
        visibility: $('room-create-vis').value,
        mapId: $('room-create-map').value
      });
      showToast('ROOM CREATED', `Share code ${room.code} to invite friends!`);
      renderRoomsDrawer();
    });

    $('btn-join-code').addEventListener('click', () => {
      const res = net.joinRoomByCode($('room-join-code').value);
      if (!res.ok) showToast('JOIN FAILED', res.msg);
      else renderRoomsDrawer();
    });

    $('btn-refresh-rooms').addEventListener('click', () => {
      net.loadPublicRooms();
      renderRoomsDrawer();
    });

    $('btn-leave-room').addEventListener('click', () => {
      net.leaveRoom();
      renderRoomsDrawer();
    });

    function launchOnlineRoomMatch(fillWithBots) {
      const ar = net.activeRoom;
      if (!ar) return;
      const slots = [];
      for (let i = 0; i < ar.maxPlayers; i++) {
        const pl = ar.players[i];
        if (pl) {
          const isMe = pl.id === net.profile.playerId;
          slots.push({
            team: pl.team,
            fighterId: pl.fighterId,
            cosmetics: pl.cosmetics,
            control: isMe ? 'p1' : 'remote',
            name: pl.name,
            remoteId: pl.id
          });
        } else if (fillWithBots) {
          const botRoster = ['kj', 'samurai', 'ninja', 'thunder', 'void', 'oni', 'valkyrie'];
          slots.push({
            team: i % 2 === 0 ? 0 : 1,
            fighterId: botRoster[i % botRoster.length],
            cosmetics: null,
            control: 'ai',
            name: `Bot_${i + 1}`
          });
        }
      }
      if (slots.length < 2) {
        showToast('NEED OPPONENT', 'Wait for another player or click "FILL EMPTY SLOTS WITH BOTS & START".');
        return;
      }
      const config = {
        matchType: 'online',
        aiDifficulty: 'medium',
        arenaId: ar.mapId,
        slots
      };
      net.broadcastMatchStart(config);
      closeAllDrawers();
      launchMatch(config);
    }

    $('btn-fill-ai-room').addEventListener('click', () => launchOnlineRoomMatch(true));
    $('btn-start-online-match').addEventListener('click', () => launchOnlineRoomMatch(false));

    // =========================================================
    // ACCOUNT & FIREBASE CONFIG
    // =========================================================
    $('btn-save-account').addEventListener('click', () => {
      net.updateAccount($('account-name-input').value, $('account-email-input').value);
      refreshLobbyHUD();
      showToast('PROFILE SAVED', `Signed in as ${net.profile.name} (${net.profile.playerId}).`);
    });

    $('btn-connect-firebase').addEventListener('click', () => {
      try {
        const cfg = JSON.parse($('firebase-config-input').value.trim());
        const res = net.connectFirebase(cfg);
        showToast('FIREBASE CLOUD', res.msg);
      } catch (e) {
        showToast('FIREBASE ERROR', 'Please paste valid Firebase JSON config.');
      }
    });

    // =========================================================
    // SOUND TOGGLE
    // =========================================================
    function toggleSoundUI() {
      const muted = engine.sound.toggleMute();
      $('btn-sound-toggle').textContent = muted ? '🔇' : '🔊';
      $('btn-hud-sound').textContent = muted ? '🔇' : '🔊';
    }
    $('btn-sound-toggle').addEventListener('click', toggleSoundUI);
    $('btn-hud-sound').addEventListener('click', toggleSoundUI);

    // =========================================================
    // LAUNCHING MATCHES & COMBAT HUD
    // =========================================================
    function buildLocalMatchConfig(modeOverride) {
      const mode = modeOverride || selectedMode;
      const p = net.profile;
      const enemyDef = DF.getFighterById(selectedEnemyFighter);

      if (mode === 'tutorial') {
        return {
          matchType: 'tutorial',
          aiDifficulty: 'noob',
          arenaId: p.selectedMap,
          slots: [
            { team: 0, fighterId: p.selectedFighter, cosmetics: p.cosmetics, control: 'p1', name: p.name },
            { team: 1, fighterId: 'samurai', cosmetics: null, control: 'dummy', name: 'Training Dummy' }
          ]
        };
      }

      if (mode === 'local1v1') {
        return {
          matchType: 'local1v1',
          arenaId: p.selectedMap,
          slots: [
            { team: 0, fighterId: p.selectedFighter, cosmetics: p.cosmetics, control: 'p1', name: p.name + ' (P1)' },
            { team: 1, fighterId: selectedEnemyFighter, cosmetics: null, control: 'p2', name: enemyDef.name + ' (P2)' }
          ]
        };
      }

      // Default: VS AI Bot (Noob / Medium / Pro)
      return {
        matchType: 'ai',
        aiDifficulty: selectedDiff,
        arenaId: p.selectedMap,
        slots: [
          { team: 0, fighterId: p.selectedFighter, cosmetics: p.cosmetics, control: 'p1', name: p.name },
          { team: 1, fighterId: selectedEnemyFighter, cosmetics: null, control: 'ai', name: `${enemyDef.name} (${selectedDiff.toUpperCase()} AI)` }
        ]
      };
    }

    function launchCampaignStage(stageNum) {
      const st = DF.getCampaignStage(stageNum);
      const p = net.profile;
      const slots = [
        { team: 0, fighterId: p.selectedFighter, cosmetics: p.cosmetics, control: 'p1', name: p.name }
      ];
      st.enemies.forEach(en => {
        slots.push({
          team: 1,
          fighterId: en.fighterId,
          name: en.name,
          hp: en.hp,
          scaleMult: en.scaleMult,
          speedMultOverride: en.speedMultOverride,
          initialAwakening: en.initialAwakening,
          permanentDarkAura: en.permanentDarkAura,
          cosmetics: en.cosmetics || null,
          control: 'ai'
        });
      });
      launchMatch({
        matchType: 'campaign',
        stageNum: st.stage,
        stageDef: st,
        aiDifficulty: st.diff,
        arenaId: st.mapId,
        timeLimit: st.timeLimit || 180,
        timeLimitLoss: !!st.timeLimitLoss,
        waveQueue: st.waveQueue || [],
        objectiveText: st.objective,
        slots
      });
    }

    function launchSurvivalMode() {
      const p = net.profile;
      const w1 = DF.getSurvivalWaveEnemies(1);
      const slots = [
        { team: 0, fighterId: p.selectedFighter, cosmetics: p.cosmetics, control: 'p1', name: p.name }
      ];
      w1.enemies.forEach(en => {
        slots.push({
          team: 1,
          fighterId: en.fighterId,
          name: en.name,
          hp: en.hp,
          control: 'ai'
        });
      });
      launchMatch({
        matchType: 'survival',
        survivalWave: 1,
        aiDifficulty: w1.diff,
        arenaId: p.selectedMap,
        objectiveText: 'SURVIVAL WAVE 1 • Defeat Enemies (+30 HP per Wave)',
        slots
      });
    }

    function launchMatch(config) {
      lastMatchConfig = config;
      $('lobby-ui').classList.add('hidden');
      $('result-overlay').classList.add('hidden');
      $('finisher-overlay').classList.add('hidden');
      $('combat-hud').classList.remove('hidden');

      $('tutorial-overlay').classList.toggle('hidden', config.matchType !== 'tutorial');
      $('local-p2-hint').classList.toggle('hidden', config.matchType !== 'local1v1');

      const objPill = $('stage-objective-pill');
      if (config.objectiveText) {
        objPill.classList.remove('hidden');
        objPill.textContent = config.objectiveText;
      } else {
        objPill.classList.add('hidden');
      }

      const modeLabel = config.matchType === 'campaign' ? `STAGE ${config.stageNum}`
        : config.matchType === 'survival' ? 'ENDLESS SURVIVAL'
          : config.matchType === 'tutorial' ? 'BEGINNER TUTORIAL'
            : config.matchType === 'local1v1' ? 'LOCAL 1v1'
              : config.matchType === 'online' ? 'ONLINE BATTLE'
                : `VS AI • ${config.aiDifficulty.toUpperCase()}`;
      $('hud-match-mode').textContent = modeLabel;

      engine.startMatch(config);
      pokiCall('gameplayStart');
      buildSkillHotbar(engine.fighters[0]);
      renderTutorialOverlay();

      if (config.matchType === 'campaign') {
        showAnnouncer(`STAGE ${config.stageNum} START`);
      } else if (config.matchType === 'survival') {
        showAnnouncer('WAVE 1 START');
      } else if (config.matchType !== 'tutorial') {
        showAnnouncer('FIGHT!');
      }

      if (onlineSyncInterval) clearInterval(onlineSyncInterval);
      if (config.matchType === 'online') {
        onlineSyncInterval = setInterval(() => {
          if (engine.mode === 'match') {
            net.sendStateSync(engine.exportLocalPlayerState());
          }
        }, 50);
      }
    }

    function returnToLobby() {
      pokiCall('gameplayStop');
      if (onlineSyncInterval) {
        clearInterval(onlineSyncInterval);
        onlineSyncInterval = null;
      }
      $('combat-hud').classList.add('hidden');
      $('result-overlay').classList.add('hidden');
      $('finisher-overlay').classList.add('hidden');
      $('lobby-ui').classList.remove('hidden');
      engine.enterLobbyShowcase(net.profile.selectedFighter, net.profile.cosmetics);
      refreshLobbyHUD();
    }

    actions.playNow = () => {
      engine.sound.playClick();
      if (selectedMode === 'campaign') {
        launchCampaignStage(net.profile.campaign.unlockedStage || 1);
      } else if (selectedMode === 'survival') {
        launchSurvivalMode();
      } else if (selectedMode === 'tutorial') {
        launchMatch(buildLocalMatchConfig('tutorial'));
      } else if (selectedMode === 'local1v1') {
        launchMatch(buildLocalMatchConfig('local1v1'));
      } else {
        launchMatch(buildLocalMatchConfig('ai'));
      }
    };

    actions.enterArena = () => {
      engine.sound.playClick();
      if (selectedMode === 'campaign') {
        launchCampaignStage(net.profile.campaign.unlockedStage || 1);
        return;
      }
      if (selectedMode === 'survival') {
        launchSurvivalMode();
        return;
      }
      if (selectedMode === 'online') {
        openDrawer('rooms');
        return;
      }
      launchMatch(buildLocalMatchConfig());
    };

    actions.startTutorial = () => {
      engine.sound.playClick();
      launchMatch(buildLocalMatchConfig('tutorial'));
    };

    $('btn-play-now').removeAttribute('onclick');
    $('btn-play-now').addEventListener('click', actions.playNow);

    $('btn-start-match').removeAttribute('onclick');
    $('btn-start-match').addEventListener('click', actions.enterArena);

    $('btn-quick-tutorial').removeAttribute('onclick');
    $('btn-quick-tutorial').addEventListener('click', actions.startTutorial);

    $('btn-hud-exit').addEventListener('click', () => {
      engine.sound.playClick();
      returnToLobby();
    });

    $('btn-result-lobby').addEventListener('click', () => {
      engine.sound.playClick();
      returnToLobby();
    });

    $('btn-rematch').addEventListener('click', () => {
      engine.sound.playClick();
      if (lastMatchConfig) launchMatch(lastMatchConfig);
    });

    // Touch / Click Hotbar & Action Pills
    $('btn-touch-m1').addEventListener('click', () => engine.triggerPlayerAction('m1'));
    $('btn-touch-dash').addEventListener('click', () => engine.triggerPlayerAction('dash'));
    $('btn-touch-jump').addEventListener('click', () => engine.triggerPlayerAction('jump'));
    $('awakening-container').addEventListener('click', () => engine.triggerPlayerAction('awaken'));

    const blockBtn = $('btn-touch-block');
    blockBtn.addEventListener('mousedown', () => { engine.keys.KeyF = true; });
    blockBtn.addEventListener('mouseup', () => { engine.keys.KeyF = false; });
    blockBtn.addEventListener('mouseleave', () => { engine.keys.KeyF = false; });

    $('btn-tut-skip-step').addEventListener('click', () => engine.skipTutorialStep());
    $('btn-tut-reset').addEventListener('click', () => engine.resetTutorialDummyHp());

    function showAnnouncer(text) {
      const b = $('announcer-banner');
      b.textContent = text;
      b.classList.remove('hidden');
      setTimeout(() => b.classList.add('hidden'), 1100);
    }

    // =========================================================
    // TSB SKILL HOTBAR & COMBAT HUD TICK UPDATE
    // =========================================================
    let lastHotbarAwakened = null;
    function buildSkillHotbar(p1) {
      if (!p1) return;
      const hotbar = $('skill-hotbar');
      hotbar.innerHTML = '';
      const list = p1.awakened ? p1.def.awakenedSkills : p1.def.skills;
      lastHotbarAwakened = p1.awakened;

      list.forEach((sk, idx) => {
        const slot = document.createElement('div');
        slot.className = 'skill-slot' + (p1.awakened ? ' awakened' : '');
        slot.id = 'skill-slot-' + idx;
        slot.innerHTML = `
          <div class="skill-cd-overlay" id="skill-cd-fill-${idx}"></div>
          <div class="skill-cd-text hidden" id="skill-cd-txt-${idx}"></div>
          <div class="skill-top">
            <span class="skill-key">${idx + 1}</span>
            <span class="skill-icon">${sk.icon}</span>
          </div>
          <div class="skill-name">${sk.name}</div>
        `;
        slot.onclick = () => engine.triggerPlayerAction('skill' + (idx + 1));
        hotbar.appendChild(slot);
      });
    }

    function renderTutorialOverlay() {
      if (!engine.tutorial) return;
      const t = engine.tutorial;
      const cur = t.steps[t.stepIndex];
      $('tut-progress').textContent = `${t.stepIndex + 1} / ${t.steps.length}`;
      $('tut-step-title').textContent = cur.title;
      $('tut-step-desc').textContent = cur.desc;

      const list = $('tut-steps-list');
      list.innerHTML = '';
      t.steps.forEach((s, idx) => {
        const item = document.createElement('div');
        item.className = 'tut-item' + (s.done ? ' done' : idx === t.stepIndex ? ' active' : '');
        item.innerHTML = `<span>${s.title}</span><span>${s.done ? '✓' : ''}</span>`;
        list.appendChild(item);
      });
    }

    // Engine Callbacks
    engine.callbacks.onPopup = spawnDamagePopup;
    engine.callbacks.onTutorialUpdate = renderTutorialOverlay;
    engine.callbacks.onEclipseBlindUpdate = (st) => {
      const banner = $('eclipse-blind-banner');
      if (!banner) return;
      if (st.p1Blinded) {
        banner.classList.remove('hidden');
        banner.textContent = `👁️ BLINDED BY TOTAL ECLIPSE DOMAIN (${st.timeLeft.toFixed(1)}s)`;
      } else if (st.enemyBlinded) {
        banner.classList.remove('hidden');
        banner.textContent = `👁️ TOTAL ECLIPSE DOMAIN — OPPONENT BLINDED (${st.timeLeft.toFixed(1)}s)`;
      } else {
        banner.classList.add('hidden');
      }
    };

    engine.callbacks.onFinisherStart = (attacker, victim, skillObj) => {
      $('finisher-title-name').textContent = skillObj.finisherName || skillObj.name.toUpperCase();
      $('finisher-title-sub').textContent = `${attacker.def.name} • 10% HP EXECUTION`;
      $('finisher-overlay').classList.remove('hidden');
      const flash = $('finisher-flash');
      flash.style.opacity = '0.75';
      setTimeout(() => { flash.style.opacity = '0'; }, 140);
    };

    engine.callbacks.onFinisherEnd = () => {
      $('finisher-overlay').classList.add('hidden');
    };

    engine.callbacks.onWaveStart = (waveNum, isBoss, customTitle) => {
      if (customTitle) {
        showAnnouncer(customTitle.toUpperCase());
      } else {
        showAnnouncer(isBoss ? `WAVE ${waveNum} BOSS!` : `WAVE ${waveNum} START`);
        $('stage-objective-pill').textContent = isBoss
          ? `SURVIVAL WAVE ${waveNum} BOSS • Defeat the Boss (+30 HP on clear)`
          : `SURVIVAL WAVE ${waveNum} • Defeat All Enemies`;
      }
    };

    engine.callbacks.onMatchEnd = (winningTeam, stats) => {
      pokiCall('gameplayStop');
      const won = winningTeam === 0;
      const starsEl = $('result-stars');
      const unlockEl = $('result-unlock-banner');
      const nextBtn = $('btn-next-stage');
      starsEl.classList.add('hidden');
      unlockEl.classList.add('hidden');
      nextBtn.classList.add('hidden');

      let rewards = { coins: 0, gems: 0, rp: 0 };
      if (lastMatchConfig && lastMatchConfig.matchType === 'campaign' && lastMatchConfig.stageDef) {
        const st = lastMatchConfig.stageDef;
        if (won) {
          const hpLeft = engine.fighters[0] ? engine.fighters[0].hp : 100;
          const res = net.recordCampaignWin(st, hpLeft);
          rewards = res;
          starsEl.classList.remove('hidden');
          starsEl.textContent = '★'.repeat(res.stars) + '☆'.repeat(3 - res.stars);
          if (res.unlockedExtras.length) {
            unlockEl.classList.remove('hidden');
            unlockEl.textContent = '🎁 UNLOCKED: ' + res.unlockedExtras.join(' • ');
          }
          if (st.stage < 20) {
            nextBtn.classList.remove('hidden');
            nextBtn.onclick = () => {
              engine.sound.playClick();
              launchCampaignStage(st.stage + 1);
            };
          }
          $('result-badge').textContent = `STAGE ${st.stage} CLEARED`;
          $('result-headline').textContent = st.stage === 20 ? 'ECLIPSE CONQUEROR!' : st.title.toUpperCase();
        } else {
          rewards = net.recordMatchResult(false);
          $('result-badge').textContent = `STAGE ${st.stage} FAILED`;
          $('result-headline').textContent = 'TRY AGAIN';
        }
      } else if (lastMatchConfig && lastMatchConfig.matchType === 'survival') {
        const res = net.recordSurvivalEnd(stats.survivalWavesCleared || 0);
        rewards = res;
        $('result-badge').textContent = res.isNewRecord ? 'NEW SURVIVAL RECORD!' : 'SURVIVAL ENDED';
        $('result-headline').textContent = `WAVES CLEARED: ${stats.survivalWavesCleared || 0}`;
        if (res.isNewRecord) {
          unlockEl.classList.remove('hidden');
          unlockEl.textContent = `🌊 NEW HIGHEST WAVE RECORD: ${res.bestWave}!`;
        }
      } else {
        rewards = net.recordMatchResult(won);
        $('result-badge').textContent = won ? 'VICTORY' : 'DEFEAT';
        $('result-headline').textContent = won ? 'ARENA CONQUERED' : 'DEFEATED IN BATTLE';
      }

      $('result-sub').textContent = stats.reason;
      $('rstat-dmg').textContent = stats.dmgDealt;
      $('rstat-combo').textContent = stats.maxCombo;
      $('rstat-coins').textContent = '+' + rewards.coins;
      $('rstat-rp').textContent = (rewards.rp >= 0 ? '+' : '') + rewards.rp;
      $('result-overlay').classList.remove('hidden');
      refreshLobbyHUD();
    };

    engine.callbacks.onMatchTick = (eng) => {
      $('hud-match-timer').textContent = (eng.matchType === 'tutorial' || eng.matchType === 'survival')
        ? (eng.matchType === 'survival' ? `W${eng.survivalWave}` : '∞')
        : Math.ceil(eng.matchTimer);

      // Update up to 4 fighter HUD slots (1v1 uses 0,1; 2v2 uses 0,1,2,3)
      let anyEnemyExecuteReady = false;
      for (let i = 0; i < 4; i++) {
        const slotEl = $('hud-slot-' + i);
        const f = eng.fighters[i];
        if (!f) {
          slotEl.classList.add('hidden');
          continue;
        }
        slotEl.classList.remove('hidden');
        $('fhb-name-' + i).textContent = f.name + (f.awakened ? ' ⚡' : '');
        $('fhb-hp-' + i).textContent = `${Math.ceil(f.hp)} / ${f.maxHp}`;
        const pct = Math.max(0, (f.hp / f.maxHp) * 100);
        $('fhb-fill-' + i).style.width = pct + '%';
        $('fhb-trail-' + i).style.width = pct + '%';

        const guardEl = $('fhb-guard-' + i);
        if (f.blockCooldown > 0) {
          guardEl.classList.add('cooldown');
          guardEl.style.width = Math.max(0, (1 - f.blockCooldown / 3.0) * 100) + '%';
        } else {
          guardEl.classList.remove('cooldown');
          guardEl.style.width = Math.max(0, (f.blockTimeLeft / 2.0) * 100) + '%';
        }

        const inExecuteRange = f.hp > 0 && f.hp <= DF.CONSTANTS.FINISHER_HP_THRESHOLD;
        slotEl.classList.toggle('danger-execute', inExecuteRange);
        if (f.team === 1 && inExecuteRange) anyEnemyExecuteReady = true;

        $('fhb-tag-' + i).textContent = f.state === 'guardBreak' ? 'GUARD BROKEN!'
          : f.state === 'block' ? `GUARD ${f.blockTimeLeft.toFixed(1)}s`
            : f.blockCooldown > 0 ? `SHIELD CD ${f.blockCooldown.toFixed(1)}s`
              : f.state === 'stun' ? 'STUNNED!'
                : inExecuteRange ? '≤10% EXECUTE!'
                  : f.awakened ? '3X AWAKENED' : '';
      }

      $('execute-ready-banner').classList.toggle('hidden', !anyEnemyExecuteReady || !!eng.finisherState);

      const p1 = eng.fighters[0];
      if (p1) {
        if (p1.awakened !== lastHotbarAwakened) buildSkillHotbar(p1);

        // Combo counter
        if (p1.comboCount >= 2) {
          $('combo-counter').classList.remove('hidden');
          $('combo-num').textContent = p1.comboCount;
        } else {
          $('combo-counter').classList.add('hidden');
        }

        // Awakening Gauge
        const awkBox = $('awakening-container');
        $('awakening-fill').style.width = p1.awakeningCharge + '%';
        awkBox.classList.toggle('ready', !p1.awakened && p1.awakeningCharge >= 100);
        awkBox.classList.toggle('awakened', p1.awakened);
        $('awakening-label').textContent = p1.awakened
          ? `${p1.def.awakeningName} — ${p1.awakeningTimer.toFixed(1)}s`
          : p1.awakeningCharge >= 100 ? 'AWAKENING READY — PRESS [G]!' : `AWAKENING: ${Math.floor(p1.awakeningCharge)}%`;

        // Skill Cooldowns
        const list = p1.awakened ? p1.def.awakenedSkills : p1.def.skills;
        list.forEach((sk, idx) => {
          const cd = p1.cooldowns[idx];
          const fill = $('skill-cd-fill-' + idx);
          const txt = $('skill-cd-txt-' + idx);
          const slot = $('skill-slot-' + idx);
          if (fill && txt && slot) {
            if (cd > 0.05) {
              slot.classList.add('on-cd');
              fill.style.height = Math.min(100, (cd / sk.cd) * 100) + '%';
              txt.classList.remove('hidden');
              txt.textContent = cd.toFixed(1);
            } else {
              slot.classList.remove('on-cd');
              fill.style.height = '0%';
              txt.classList.add('hidden');
            }
          }
        });
      }
    };

    // Network Event Bindings
    net.on('networkStatus', (txt) => { $('net-status-text').textContent = txt; });
    net.on('toast', (t) => showToast(t.title, t.msg, t.kind));
    net.on('roomUpdated', () => {
      if (!$('drawer-rooms').classList.contains('hidden')) renderRoomsDrawer();
    });
    net.on('roomsListUpdated', () => {
      if (!$('drawer-rooms').classList.contains('hidden')) renderRoomsDrawer();
    });
    net.on('inviteReceived', (inv) => {
      showToast(
        '1v1 MATCH INVITE',
        `${inv.fromName} invited you to Room ${inv.roomCode}!`,
        'invite',
        [
          {
            label: 'ACCEPT & JOIN',
            onClick: () => {
              net.joinRoomByCode(inv.roomCode);
              openDrawer('rooms');
            }
          }
        ]
      );
    });
    net.on('onlineMatchStart', (cfg) => {
      // Remap perspective so local player is p1 control
      const remapped = {
        ...cfg,
        slots: cfg.slots.map(s => ({
          ...s,
          control: s.remoteId === net.profile.playerId ? 'p1' : (s.control === 'ai' ? 'ai' : 'remote')
        }))
      };
      // Ensure local player is index 0 for HUD
      remapped.slots.sort((a, b) => (a.control === 'p1' ? -1 : b.control === 'p1' ? 1 : 0));
      closeAllDrawers();
      launchMatch(remapped);
    });
    net.on('remoteState', (packet) => {
      if (engine.mode === 'match' && packet.state) {
        const remoteFighter = engine.fighters.find(f => f.control === 'remote' && f.remoteId === packet.playerId)
          || engine.fighters.find(f => f.control === 'remote');
        if (remoteFighter) engine.remoteInputs[remoteFighter.index] = packet.state;
      }
    });

    // =========================================================
    // INITIAL BOOTSTRAP & NON-BLOCKING POKI SDK INIT
    // =========================================================
    populateSelects();
    refreshLobbyHUD();
    engine.enterLobbyShowcase(net.profile.selectedFighter, net.profile.cosmetics);

    setTimeout(async () => {
      try {
        if (typeof global.PokiSDK !== 'undefined' && global.PokiSDK && typeof global.PokiSDK.init === 'function') {
          await Promise.resolve(global.PokiSDK.init());
          pokiCall('gameLoadingFinished');
        }
      } catch (e) {
        try { pokiCall('gameLoadingFinished'); } catch (_) { }
      }
    }, 0);
  }

  if (document.readyState === 'complete') {
    bootApp();
  } else {
    window.addEventListener('load', bootApp);
  }
})(window);
