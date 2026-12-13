// network.js — Accounts, Rank System, Friends & 1v1 Invites, Multi-Room Online (PeerJS + BroadcastChannel + Firebase)
(function (global) {
  'use strict';

  const STORAGE_KEY = 'darkfight_v3_profile';
  const ROOMS_STORAGE_KEY = 'darkfight_v3_public_rooms';

  const RANK_TIERS = [
    { min: 0, name: 'BRONZE', cls: 'rank-bronze' },
    { min: 500, name: 'SILVER', cls: 'rank-silver' },
    { min: 1000, name: 'GOLD II', cls: 'rank-gold' },
    { min: 1500, name: 'PLATINUM', cls: 'rank-platinum' },
    { min: 2000, name: 'DIAMOND', cls: 'rank-diamond' },
    { min: 2600, name: 'SHADOW MASTER', cls: 'rank-shadow' }
  ];

  function getRankForRP(rp) {
    let tier = RANK_TIERS[0];
    for (const r of RANK_TIERS) {
      if (rp >= r.min) tier = r;
    }
    return tier;
  }

  class NetworkManager {
    constructor() {
      this.listeners = {};
      this.peer = null;
      this.connections = [];
      this.activeRoom = null;
      this.publicRooms = [];
      this.firebaseApp = null;
      this.firebaseDb = null;
      this.firebaseAuth = null;
      this.bc = null;
      this.profile = this.loadProfile();

      this.initLocalBus();
      this.loadPublicRooms();
    }

    on(event, fn) {
      if (!this.listeners) this.listeners = {};
      if (!this.listeners[event]) this.listeners[event] = [];
      this.listeners[event].push(fn);
    }

    emit(event, payload) {
      if (!this.listeners) this.listeners = {};
      (this.listeners[event] || []).forEach(fn => fn(payload));
    }

    // =========================================================
    // PROFILE, RANK, COINS, GEMS & COSMETICS PERSISTENCE
    // =========================================================
    loadProfile() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (p && p.playerId) {
            // Migrate any missing fields cleanly
            p.isVip = !!p.isVip;
            p.unlockedFighters = p.unlockedFighters || [];
            p.unlockedWearables = p.unlockedWearables || [];
            p.unlockedColors = p.unlockedColors || [];
            p.rankTitle = p.rankTitle || '';
            p.bestSurvivalWave = p.bestSurvivalWave || 0;
            p.campaign = p.campaign || { unlockedStage: 1, stars: {} };
            p.selectedFighter = p.selectedFighter || 'kj';
            p.selectedMap = p.selectedMap || 'library';
            p.cosmetics = p.cosmetics || { bodyColor: 'classic_white', head: null, neck: null, coat: null };
            if (!p.cosmetics.bodyColor) p.cosmetics.bodyColor = 'classic_white';
            if (typeof p.coins !== 'number') p.coins = 500;
            return p;
          }
        }
      } catch (e) { }

      const randomNum = Math.floor(1000 + Math.random() * 8999);
      const fresh = {
        playerId: 'DF-ID-' + randomNum,
        name: 'ShadowFighter',
        email: '',
        coins: 500,
        gems: 50,
        rp: 1240,
        wins: 0,
        losses: 0,
        isVip: false,
        unlockedFighters: [],
        unlockedWearables: [],
        unlockedColors: [],
        rankTitle: '',
        bestSurvivalWave: 0,
        campaign: { unlockedStage: 1, stars: {} },
        selectedFighter: 'kj',
        selectedMap: 'library',
        cosmetics: {
          bodyColor: 'classic_white',
          head: null,
          neck: null,
          coat: null
        },
        friends: [
          { id: 'DF-ID-7741', name: 'KuroBlade', rank: 'PLATINUM', online: true },
          { id: 'DF-ID-5519', name: 'AikoShinobi', rank: 'GOLD II', online: true },
          { id: 'DF-ID-9034', name: 'StormRaijin', rank: 'SHADOW MASTER', online: false }
        ]
      };
      this.saveProfile(fresh);
      return fresh;
    }

    saveProfile(p) {
      if (p) this.profile = p;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.profile));
      } catch (e) { }
      this.emit('profileUpdated', this.profile);
    }

    getRank() {
      if (this.profile.rankTitle) {
        return { name: this.profile.rankTitle, cls: 'rank-shadow' };
      }
      return getRankForRP(this.profile.rp);
    }

    isFighterUnlocked(fighterId) {
      const f = DF.getFighterById(fighterId);
      if (!f.coinPrice) return true;
      return this.profile.unlockedFighters.includes(fighterId);
    }

    isColorUnlocked(colorDef) {
      if (!colorDef.requiresVip) return true;
      return this.profile.isVip || (this.profile.unlockedColors || []).includes(colorDef.id);
    }

    isWearableUnlocked(wearDef) {
      if (wearDef.stageUnlock) {
        return (this.profile.unlockedWearables || []).includes(wearDef.id);
      }
      if (!wearDef.requiresVip) return true;
      return this.profile.isVip || (this.profile.unlockedWearables || []).includes(wearDef.id);
    }

    unlockVipPassWithCoins() {
      const cost = DF.VIP_PASS.priceCoins;
      if (this.profile.isVip) return { ok: true, already: true };
      if (this.profile.coins < cost) {
        return { ok: false, msg: `Need ${cost.toLocaleString()} Coins (you have ${this.profile.coins.toLocaleString()}). Earn Coins in Stages, Survival & Battles!` };
      }
      this.profile.coins -= cost;
      this.profile.isVip = true;
      this.saveProfile();
      return { ok: true, cost };
    }

    unlockFighterWithCoins(fighterId) {
      const f = DF.getFighterById(fighterId);
      const cost = f.coinPrice || 0;
      if (this.isFighterUnlocked(fighterId)) return { ok: true, already: true };
      if (this.profile.coins < cost) {
        return { ok: false, msg: `Need ${cost.toLocaleString()} Coins to unlock ${f.name} (you have ${this.profile.coins.toLocaleString()}).` };
      }
      this.profile.coins -= cost;
      this.profile.unlockedFighters.push(fighterId);
      this.profile.selectedFighter = fighterId;
      this.saveProfile();
      return { ok: true, cost, fighter: f };
    }

    unlockColorWithCoins(colorDef) {
      const cost = colorDef.priceCoins || 0;
      if (this.isColorUnlocked(colorDef)) return { ok: true, already: true };
      if (this.profile.coins < cost) {
        return { ok: false, msg: `Need ${cost.toLocaleString()} Coins for ${colorDef.name} (you have ${this.profile.coins.toLocaleString()}).` };
      }
      this.profile.coins -= cost;
      this.profile.unlockedColors = this.profile.unlockedColors || [];
      this.profile.unlockedColors.push(colorDef.id);
      this.profile.cosmetics.bodyColor = colorDef.id;
      this.saveProfile();
      return { ok: true, cost };
    }

    unlockWearableWithCoins(wearDef) {
      const cost = wearDef.priceCoins || 0;
      if (this.isWearableUnlocked(wearDef)) return { ok: true, already: true };
      if (this.profile.coins < cost) {
        return { ok: false, msg: `Need ${cost.toLocaleString()} Coins for ${wearDef.name} (you have ${this.profile.coins.toLocaleString()}).` };
      }
      this.profile.coins -= cost;
      this.profile.unlockedWearables = this.profile.unlockedWearables || [];
      this.profile.unlockedWearables.push(wearDef.id);
      this.profile.cosmetics[wearDef.slot] = wearDef.id;
      this.saveProfile();
      return { ok: true, cost };
    }

    recordCampaignWin(stageDef, playerHpLeft) {
      const stars = playerHpLeft >= 110 ? 3 : (playerHpLeft >= 50 ? 2 : 1);
      const prevStars = this.profile.campaign.stars[stageDef.stage] || 0;
      this.profile.campaign.stars[stageDef.stage] = Math.max(prevStars, stars);
      if (stageDef.stage >= this.profile.campaign.unlockedStage && stageDef.stage < 20) {
        this.profile.campaign.unlockedStage = stageDef.stage + 1;
      }
      this.profile.wins++;
      this.profile.coins += stageDef.rewardCoins;
      this.profile.rp += 25;

      const unlockedExtras = [];
      if (stageDef.rewardItem && !this.profile.unlockedWearables.includes(stageDef.rewardItem.id)) {
        this.profile.unlockedWearables.push(stageDef.rewardItem.id);
        unlockedExtras.push(stageDef.rewardItem.label);
      }
      if (stageDef.rewardTitle && this.profile.rankTitle !== stageDef.rewardTitle) {
        this.profile.rankTitle = stageDef.rewardTitle;
        unlockedExtras.push(`Title: ${stageDef.rewardTitle}`);
      }
      this.saveProfile();
      return { stars, coins: stageDef.rewardCoins, rp: 25, unlockedExtras };
    }

    recordSurvivalEnd(wavesCleared) {
      const isNewRecord = wavesCleared > (this.profile.bestSurvivalWave || 0);
      if (isNewRecord) this.profile.bestSurvivalWave = wavesCleared;
      const coins = wavesCleared * 35 + 40;
      const rp = wavesCleared * 8;
      this.profile.coins += coins;
      this.profile.rp += rp;
      this.saveProfile();
      return { isNewRecord, coins, rp, bestWave: this.profile.bestSurvivalWave };
    }

    recordMatchResult(won) {
      if (won) {
        this.profile.wins++;
        this.profile.coins += 150;
        this.profile.gems += 25;
        this.profile.rp += 35;
      } else {
        this.profile.losses++;
        this.profile.coins += 50;
        this.profile.rp = Math.max(0, this.profile.rp - 12);
      }
      this.saveProfile();
      return { coins: won ? 150 : 50, gems: won ? 25 : 0, rp: won ? 35 : -12 };
    }

    updateAccount(name, email) {
      if (name && name.trim()) this.profile.name = name.trim().slice(0, 20);
      if (email !== undefined) this.profile.email = email.trim();
      this.saveProfile();
      if (this.firebaseAuth && this.profile.email) {
        this.firebaseAuth.signInAnonymously().catch(() => { });
      }
    }

    // =========================================================
    // FRIENDS & 1V1 INVITES
    // =========================================================
    addFriend(query) {
      const q = (query || '').trim();
      if (!q) return { ok: false, msg: 'Enter a Player ID or Name.' };
      const existing = this.profile.friends.find(
        f => f.id.toUpperCase() === q.toUpperCase() || f.name.toLowerCase() === q.toLowerCase()
      );
      if (existing) return { ok: false, msg: 'Player is already in your Friends list.' };

      const isId = q.toUpperCase().startsWith('DF-ID-');
      const newFriend = {
        id: isId ? q.toUpperCase() : 'DF-ID-' + Math.floor(1000 + Math.random() * 8999),
        name: isId ? 'Fighter_' + q.slice(-4) : q,
        rank: 'GOLD II',
        online: true
      };
      this.profile.friends.unshift(newFriend);
      this.saveProfile();
      return { ok: true, friend: newFriend };
    }

    send1v1Invite(friendId) {
      const friend = this.profile.friends.find(f => f.id === friendId);
      if (!friend) return;
      if (!this.activeRoom) {
        this.createRoom({
          name: `${this.profile.name}'s 1v1 Duel`,
          format: '1v1',
          visibility: 'private',
          mapId: this.profile.selectedMap
        });
      }
      const invitePayload = {
        type: 'invite1v1',
        fromId: this.profile.playerId,
        fromName: this.profile.name,
        toId: friendId,
        roomCode: this.activeRoom.code,
        mapId: this.activeRoom.mapId,
        timestamp: Date.now()
      };
      this.broadcastBus(invitePayload);
      this.emit('toast', {
        title: '1v1 INVITE SENT',
        msg: `Invited ${friend.name} (${friend.id}) to room ${this.activeRoom.code}.`,
        kind: 'info'
      });
    }

    // =========================================================
    // BROADCASTCHANNEL + LOCALSTORAGE MULTI-TAB & PEERJS SYNC
    // =========================================================
    initLocalBus() {
      try {
        if (typeof BroadcastChannel !== 'undefined') {
          this.bc = new BroadcastChannel('darkfight_v3_channel');
          this.bc.onmessage = (ev) => this.handleBusMessage(ev.data);
        }
      } catch (e) {
        this.bc = null;
      }

      window.addEventListener('storage', (ev) => {
        if (ev.key === 'darkfight_v3_bus_msg' && ev.newValue) {
          try {
            const msg = JSON.parse(ev.newValue);
            this.handleBusMessage(msg);
          } catch (e) { }
        }
        if (ev.key === ROOMS_STORAGE_KEY) {
          this.loadPublicRooms();
        }
      });
    }

    broadcastBus(msg) {
      msg._sender = this.profile.playerId;
      if (this.bc) {
        try { this.bc.postMessage(msg); } catch (e) { }
      }
      try {
        localStorage.setItem('darkfight_v3_bus_msg', JSON.stringify({ ...msg, _nonce: Math.random() }));
      } catch (e) { }
    }

    handleBusMessage(msg) {
      if (!msg || msg._sender === this.profile.playerId) return;

      if (msg.type === 'invite1v1') {
        this.emit('inviteReceived', msg);
      } else if (msg.type === 'roomUpdate') {
        if (this.activeRoom && msg.room && msg.room.code === this.activeRoom.code) {
          this.activeRoom = msg.room;
          this.emit('roomUpdated', this.activeRoom);
        }
        this.loadPublicRooms();
      } else if (msg.type === 'joinRequest' && this.activeRoom && msg.roomCode === this.activeRoom.code && this.activeRoom.hostId === this.profile.playerId) {
        this.acceptJoinIntoActiveRoom(msg.player);
      } else if (msg.type === 'matchStart' && this.activeRoom && msg.roomCode === this.activeRoom.code) {
        this.emit('onlineMatchStart', msg.config);
      } else if (msg.type === 'stateSync' && this.activeRoom && msg.roomCode === this.activeRoom.code) {
        this.emit('remoteState', msg);
      }
    }

    // =========================================================
    // FIREBASE CLOUD SETUP (OPTIONAL FOR GITHUB PAGES GLOBAL SYNC)
    // =========================================================
    connectFirebase(configObj) {
      if (typeof firebase === 'undefined') {
        return { ok: false, msg: 'Firebase SDK unavailable.' };
      }
      try {
        if (!firebase.apps.length) {
          this.firebaseApp = firebase.initializeApp(configObj);
        } else {
          this.firebaseApp = firebase.app();
        }
        this.firebaseAuth = firebase.auth();
        this.firebaseDb = firebase.database();
        this.firebaseAuth.signInAnonymously().catch(() => { });

        // Listen for global public rooms
        this.firebaseDb.ref('publicRooms').on('value', (snap) => {
          const val = snap.val() || {};
          const list = Object.values(val);
          this.publicRooms = list;
          this.emit('roomsListUpdated', this.publicRooms);
        });

        this.emit('networkStatus', 'FIREBASE CLOUD CONNECTED');
        return { ok: true, msg: 'Connected to Firebase Cloud!' };
      } catch (err) {
        return { ok: false, msg: err.message || 'Invalid Firebase Config.' };
      }
    }

    // =========================================================
    // MULTI-ROOM ONLINE BROWSER (DF-XXXX)
    // =========================================================
    loadPublicRooms() {
      let stored = [];
      try {
        stored = JSON.parse(localStorage.getItem(ROOMS_STORAGE_KEY) || '[]');
      } catch (e) { }

      // Keep recent rooms (< 20 minutes old) + provide active showcase lobby rooms
      const now = Date.now();
      stored = stored.filter(r => now - (r.createdAt || now) < 20 * 60 * 1000);
      this.publicRooms = stored;
      this.emit('roomsListUpdated', this.publicRooms);
    }

    savePublicRoom(room) {
      if (room.visibility !== 'public') return;
      let stored = [];
      try { stored = JSON.parse(localStorage.getItem(ROOMS_STORAGE_KEY) || '[]'); } catch (e) { }
      stored = stored.filter(r => r.code !== room.code);
      stored.unshift(room);
      try { localStorage.setItem(ROOMS_STORAGE_KEY, JSON.stringify(stored.slice(0, 15))); } catch (e) { }

      if (this.firebaseDb) {
        this.firebaseDb.ref('publicRooms/' + room.code).set(room).catch(() => { });
      }
      this.loadPublicRooms();
    }

    removePublicRoom(code) {
      let stored = [];
      try { stored = JSON.parse(localStorage.getItem(ROOMS_STORAGE_KEY) || '[]'); } catch (e) { }
      stored = stored.filter(r => r.code !== code);
      try { localStorage.setItem(ROOMS_STORAGE_KEY, JSON.stringify(stored)); } catch (e) { }
      if (this.firebaseDb) {
        this.firebaseDb.ref('publicRooms/' + code).remove().catch(() => { });
      }
      this.loadPublicRooms();
    }

    createRoom({ name, format, visibility, mapId }) {
      const code = 'DF-' + Math.floor(1000 + Math.random() * 8999);
      const maxPlayers = format === '2v2' ? 4 : 2;
      const room = {
        code,
        name: (name || 'Shadow Arena').trim(),
        format: format || '1v1',
        visibility: visibility || 'public',
        mapId: mapId || this.profile.selectedMap,
        hostId: this.profile.playerId,
        maxPlayers,
        createdAt: Date.now(),
        players: [
          {
            id: this.profile.playerId,
            name: this.profile.name,
            fighterId: this.profile.selectedFighter,
            cosmetics: this.profile.cosmetics,
            team: 0
          }
        ]
      };
      this.activeRoom = room;
      this.savePublicRoom(room);
      this.initHostPeer(code);
      this.emit('roomUpdated', room);
      return room;
    }

    joinRoomByCode(rawCode) {
      const code = (rawCode || '').trim().toUpperCase();
      if (!code.startsWith('DF-')) return { ok: false, msg: 'Room code must be formatted like DF-1234.' };

      const localFound = this.publicRooms.find(r => r.code === code);
      const playerObj = {
        id: this.profile.playerId,
        name: this.profile.name,
        fighterId: this.profile.selectedFighter,
        cosmetics: this.profile.cosmetics,
        team: 1
      };

      if (localFound) {
        if (localFound.players.length >= localFound.maxPlayers) {
          return { ok: false, msg: 'Room is already full.' };
        }
        const already = localFound.players.find(p => p.id === this.profile.playerId);
        if (!already) {
          playerObj.team = localFound.players.length % 2 === 0 ? 0 : 1;
          localFound.players.push(playerObj);
        }
        this.activeRoom = localFound;
        this.savePublicRoom(localFound);
        this.broadcastBus({ type: 'joinRequest', roomCode: code, player: playerObj });
        this.connectToPeerHost(code, playerObj);
        this.emit('roomUpdated', this.activeRoom);
        return { ok: true, room: this.activeRoom };
      }

      // Attempt direct PeerJS P2P connection across internet!
      this.activeRoom = {
        code,
        name: 'Remote Room ' + code,
        format: '1v1',
        visibility: 'private',
        mapId: this.profile.selectedMap,
        hostId: 'remote',
        maxPlayers: 2,
        players: [
          { id: 'host', name: 'Host (' + code + ')', fighterId: 'samurai', team: 0 },
          playerObj
        ]
      };
      this.connectToPeerHost(code, playerObj);
      this.emit('roomUpdated', this.activeRoom);
      return { ok: true, room: this.activeRoom };
    }

    acceptJoinIntoActiveRoom(playerObj) {
      if (!this.activeRoom) return;
      if (this.activeRoom.players.some(p => p.id === playerObj.id)) return;
      if (this.activeRoom.players.length >= this.activeRoom.maxPlayers) return;
      playerObj.team = this.activeRoom.players.length % 2 === 0 ? 0 : 1;
      this.activeRoom.players.push(playerObj);
      this.savePublicRoom(this.activeRoom);
      this.broadcastBus({ type: 'roomUpdate', room: this.activeRoom });
      this.sendPeerAll({ type: 'roomUpdate', room: this.activeRoom });
      this.emit('roomUpdated', this.activeRoom);
    }

    leaveRoom() {
      if (!this.activeRoom) return;
      const code = this.activeRoom.code;
      if (this.activeRoom.hostId === this.profile.playerId) {
        this.removePublicRoom(code);
      }
      this.activeRoom = null;
      if (this.peer) {
        try { this.peer.destroy(); } catch (e) { }
        this.peer = null;
      }
      this.connections = [];
      this.emit('roomUpdated', null);
    }

    // =========================================================
    // PEERJS P2P TRANSPORT (0.peerjs.com)
    // =========================================================
    initHostPeer(roomCode) {
      if (typeof Peer === 'undefined') return;
      try {
        if (this.peer) this.peer.destroy();
        const peerId = 'darkfight-v3-' + roomCode.toLowerCase();
        this.peer = new Peer(peerId);
        this.peer.on('open', () => {
          this.emit('networkStatus', 'P2P HOST: ' + roomCode);
        });
        this.peer.on('connection', (conn) => {
          this.connections.push(conn);
          conn.on('data', (data) => this.handlePeerData(data, conn));
        });
        this.peer.on('error', () => {
          // Offline / file:/// fallback continues silently via BroadcastChannel
        });
      } catch (e) { }
    }

    connectToPeerHost(roomCode, playerObj) {
      if (typeof Peer === 'undefined') return;
      try {
        if (this.peer) this.peer.destroy();
        this.peer = new Peer();
        this.peer.on('open', () => {
          const hostId = 'darkfight-v3-' + roomCode.toLowerCase();
          const conn = this.peer.connect(hostId);
          conn.on('open', () => {
            this.connections.push(conn);
            conn.send({ type: 'joinRequest', roomCode, player: playerObj });
            this.emit('networkStatus', 'P2P LINKED: ' + roomCode);
          });
          conn.on('data', (data) => this.handlePeerData(data, conn));
        });
        this.peer.on('error', () => { });
      } catch (e) { }
    }

    sendPeerAll(data) {
      this.connections.forEach(c => {
        if (c && c.open) {
          try { c.send(data); } catch (e) { }
        }
      });
    }

    handlePeerData(data) {
      if (!data) return;
      if (data.type === 'joinRequest' && this.activeRoom) {
        this.acceptJoinIntoActiveRoom(data.player);
      } else if (data.type === 'roomUpdate' && data.room) {
        this.activeRoom = data.room;
        this.emit('roomUpdated', this.activeRoom);
      } else if (data.type === 'matchStart') {
        this.emit('onlineMatchStart', data.config);
      } else if (data.type === 'stateSync') {
        this.emit('remoteState', data);
      }
    }

    broadcastMatchStart(config) {
      if (!this.activeRoom) return;
      const packet = { type: 'matchStart', roomCode: this.activeRoom.code, config };
      this.broadcastBus(packet);
      this.sendPeerAll(packet);
    }

    sendStateSync(state) {
      if (!this.activeRoom || !state) return;
      const packet = {
        type: 'stateSync',
        roomCode: this.activeRoom.code,
        playerId: this.profile.playerId,
        state
      };
      this.broadcastBus(packet);
      this.sendPeerAll(packet);
    }
  }

  global.DF = global.DF || {};
  global.DF.NetworkManager = NetworkManager;
})(window);
