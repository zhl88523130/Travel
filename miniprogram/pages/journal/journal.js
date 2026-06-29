const { DEFAULT_DATA, EXTRA_MARKERS, DAY_COLORS } = require('../../utils/default-data');

const STORAGE_KEY = 'travel_journal_v4';

Page({
  data: {
    // Core data
    days: [],
    displayDays: [],

    // Search
    searchQuery: '',
    filteredCount: 0,

    // Map
    mapLat: 34.25,
    mapLng: 113.0,
    mapScale: 7,
    mapMarkers: [],
    includePoints: [],
    activeDayFilter: 'all',
    mapFoodCity: '',

    // Toast
    toastMsg: '',
    toastVisible: false,

    // Edit modal (single field)
    editModal: {
      visible: false,
      field: '',
      value: '',
      dayIndex: -1,
      actIndex: undefined
    },

    // Activity edit modal (time + desc together)
    actEditModal: {
      visible: false,
      time: '',
      desc: '',
      dayIndex: -1,
      actIndex: -1,
      isNew: false
    }
  },

  /* ========== LIFECYCLE ========== */
  onLoad() {
    this.loadData();
    this.renderAll();
    this.updateMap();
  },

  onReady() {
    // Create map context after map component is ready
    this.mapCtx = wx.createMapContext('myMap');
  },

  /* ========== DATA ========== */
  loadData() {
    try {
      const raw = wx.getStorageSync(STORAGE_KEY);
      if (raw) {
        this.setData({ days: JSON.parse(raw) });
      }
    } catch (e) {
      // ignore corrupt data
    }
    if (!this.data.days || !this.data.days.length) {
      const copy = JSON.parse(JSON.stringify(DEFAULT_DATA));
      this.setData({ days: copy });
      this.saveData();
    }
  },

  saveData() {
    wx.setStorageSync(STORAGE_KEY, JSON.stringify(this.data.days));
  },

  /* ========== RENDER ========== */
  renderAll() {
    const displayDays = this.data.days.map((day, i) => {
      return Object.assign({}, day, {
        dimmed: false,
        highlight: false,
        _index: i
      });
    });
    this.setData({ displayDays });

    // Re-apply search if active
    if (this.data.searchQuery) {
      this.applySearch();
    }
    // Update map toolbar
    this.updateMap();
  },

  /* ========== SEARCH ========== */
  onSearchInput(e) {
    const q = (e.detail.value || '').trim();
    this.setData({ searchQuery: q });
    this.applySearch();
  },

  onClearSearch() {
    this.setData({ searchQuery: '', filteredCount: 0 });
    this.applySearch();
  },

  applySearch() {
    const q = this.data.searchQuery.toLowerCase();
    let hits = 0;
    const displayDays = this.data.days.map((day) => {
      const d = Object.assign({}, day, { dimmed: false, _index: day._index });
      if (!q) {
        d.activities = day.activities.map(a => Object.assign({}, a, { hidden: false }));
        return d;
      }
      const dayText = (day.date + day.city + day.accommodation + day.timeDesc).toLowerCase();
      const dayMatch = dayText.includes(q);
      let hasVisibleAct = false;
      d.activities = day.activities.map(a => {
        const aText = (a.time + a.desc).toLowerCase();
        const match = aText.includes(q);
        if (match) { hits++; hasVisibleAct = true; }
        return Object.assign({}, a, { hidden: !match });
      });
      if (dayMatch) { hits++; d.dimmed = false; }
      else if (!hasVisibleAct) { d.dimmed = true; }
      else { d.dimmed = false; }
      return d;
    });
    this.setData({ displayDays, filteredCount: hits });
  },

  /* ========== MAP ========== */
  updateMap() {
    const { days, activeDayFilter } = this.data;
    const markers = [];
    const points = [];

    // POI markers (filtered by active day)
    const dayIdx = activeDayFilter === 'all' ? null : parseInt(activeDayFilter);
    const filtered = dayIdx !== null
      ? EXTRA_MARKERS.filter(m => m.day === dayIdx)
      : EXTRA_MARKERS;

    filtered.forEach((m, idx) => {
      const color = DAY_COLORS[m.day % DAY_COLORS.length];
      markers.push({
        id: idx,
        latitude: m.coord[0],
        longitude: m.coord[1],
        iconPath: '',
        width: 20,
        height: 20,
        callout: {
          content: m.label,
          color: '#1e1b18',
          fontSize: 12,
          borderRadius: 8,
          bgColor: '#ffffff',
          padding: 6,
          display: 'BYCLICK'
        },
        label: {
          content: '●',
          color: color,
          fontSize: 16,
          anchorX: -4,
          anchorY: -16
        }
      });
      points.push({ latitude: m.coord[0], longitude: m.coord[1] });
    });

    // Day main markers
    const range = dayIdx !== null ? [dayIdx] : days.map((_, i) => i);
    range.forEach(i => {
      const d = days[i];
      if (!d || !d.markerCoord) return;
      const color = DAY_COLORS[i % DAY_COLORS.length];
      markers.push({
        id: 100 + i,
        latitude: d.markerCoord[0],
        longitude: d.markerCoord[1],
        iconPath: '',
        width: 20,
        height: 20,
        callout: {
          content: d.markerLabel,
          color: '#1e1b18',
          fontSize: 12,
          borderRadius: 8,
          bgColor: '#ffffff',
          padding: 6,
          display: 'BYCLICK'
        },
        label: {
          content: String(i + 1),
          color: '#ffffff',
          fontSize: 12,
          bgColor: color,
          borderRadius: 12,
          padding: 4,
          anchorX: -2,
          anchorY: -18
        }
      });
      points.push({ latitude: d.markerCoord[0], longitude: d.markerCoord[1] });
    });

    const mapFoodCity = dayIdx !== null && days[dayIdx] ? days[dayIdx].city : '';

    this.setData({
      mapMarkers: markers,
      includePoints: points,
      mapFoodCity
    });
  },

  onMarkerTap(e) {
    const markerId = e.detail.markerId;
    // Find and scroll to related day card
    const marker = this.data.mapMarkers.find(m => m.id === markerId);
    if (marker && marker.id >= 100) {
      const di = marker.id - 100;
      this.focusDayOnMap(di);
    }
  },

  onCalloutTap(e) {
    this.onMarkerTap(e);
  },

  onFilterDay(e) {
    const day = e.currentTarget.dataset.day;
    this.setData({ activeDayFilter: day });
    this.updateMap();

    if (day !== 'all') {
      const di = parseInt(day);
      if (!isNaN(di)) this.focusDayOnMap(di);
    } else {
      this.showAllMarkers();
    }
  },

  focusDayOnMap(di) {
    const d = this.data.days[di];
    if (!d || !d.markerCoord) return;

    this.setData({
      mapLat: d.markerCoord[0],
      mapLng: d.markerCoord[1],
      mapScale: 13,
      activeDayFilter: di
    });
    this.updateMap();

    // Highlight the card briefly
    const displayDays = this.data.displayDays.map((dd, i) => {
      return Object.assign({}, dd, { highlight: i === di });
    });
    this.setData({ displayDays });
    setTimeout(() => {
      const cleared = this.data.displayDays.map(dd => Object.assign({}, dd, { highlight: false }));
      this.setData({ displayDays: cleared });
    }, 2000);
  },

  showAllMarkers() {
    const pts = [];
    this.data.days.forEach(d => {
      if (d.markerCoord) pts.push({ latitude: d.markerCoord[0], longitude: d.markerCoord[1] });
    });
    EXTRA_MARKERS.forEach(m => {
      pts.push({ latitude: m.coord[0], longitude: m.coord[1] });
    });
    this.setData({ includePoints: pts });
  },

  onMapFoodTap() {
    const city = this.data.mapFoodCity;
    if (!city) return;
    // Show city food search — open webview with Meituan
    const url = `https://i.meituan.com/s/?keyword=${encodeURIComponent(city + '美食')}&area=${encodeURIComponent(city)}`;
    wx.setClipboardData({
      data: url,
      success: () => {
        wx.showToast({ title: 'Link copied — open in browser', icon: 'none', duration: 2000 });
      }
    });
  },

  onSearchFood(e) {
    const di = parseInt(e.currentTarget.dataset.index);
    const d = this.data.days[di];
    if (!d) return;
    const url = `https://i.meituan.com/s/?keyword=${encodeURIComponent(d.city + '美食')}&area=${encodeURIComponent(d.city)}`;
    wx.setClipboardData({
      data: url,
      success: () => {
        wx.showToast({ title: `Meituan link for ${d.city} copied`, icon: 'none', duration: 2000 });
      }
    });
  },

  /* ========== INLINE EDITING (long press) ========== */
  onLongPressField(e) {
    const dataset = e.currentTarget.dataset;
    const di = parseInt(dataset.index);
    const field = dataset.field;
    if (isNaN(di)) return;

    const d = this.data.days[di];
    let value = '';
    switch (field) {
      case 'date': value = d.date; break;
      case 'accommodation': value = d.accommodation; break;
    }

    this.setData({
      editModal: {
        visible: true,
        field: field,
        value: value,
        dayIndex: di,
        actIndex: undefined
      }
    });
  },

  onLongPressFieldTime(e) {
    const di = parseInt(e.currentTarget.dataset.index);
    if (isNaN(di)) return;
    const d = this.data.days[di];
    // Edit all three time fields
    wx.showActionSheet({
      itemList: ['Edit time', 'Edit description', 'Edit both'],
      success: (res) => {
        const d2 = this.data.days[di];
        if (res.tapIndex === 0) {
          this.setData({
            editModal: { visible: true, field: 'time', value: d2.time, dayIndex: di, actIndex: undefined }
          });
        } else if (res.tapIndex === 1) {
          this.setData({
            editModal: { visible: true, field: 'timeDesc', value: d2.timeDesc, dayIndex: di, actIndex: undefined }
          });
        } else if (res.tapIndex === 2) {
          this.setData({
            editModal: { visible: true, field: 'time', value: d2.time, dayIndex: di, actIndex: undefined }
          });
          // Chain: save time first, then edit timeDesc
          this._chainEdit = { field: 'timeDesc', di: di };
        }
      }
    });
  },

  onLongPressActField(e) {
    const dataset = e.currentTarget.dataset;
    const di = parseInt(dataset.index);
    const ai = parseInt(dataset.act);
    if (isNaN(di) || isNaN(ai)) return;

    const act = this.data.days[di].activities[ai];
    if (!act) return;

    this.setData({
      actEditModal: {
        visible: true,
        time: act.time,
        desc: act.desc,
        dayIndex: di,
        actIndex: ai,
        isNew: false
      }
    });
  },

  onEditInput(e) {
    this.setData({ 'editModal.value': e.detail.value });
  },

  onEditConfirm() {
    const { field, value, dayIndex, actIndex } = this.data.editModal;
    const v = value.trim();
    if (!v) {
      this.setData({ 'editModal.visible': false });
      return;
    }

    const days = this.data.days;
    const d = days[dayIndex];
    if (!d) return;

    switch (field) {
      case 'date': d.date = v; break;
      case 'time': if (actIndex !== undefined) d.activities[actIndex].time = v; else d.time = v; break;
      case 'timeDesc': d.timeDesc = v; break;
      case 'accommodation': d.accommodation = v; break;
      case 'desc': if (actIndex !== undefined) d.activities[actIndex].desc = v; break;
    }

    this.setData({ days, 'editModal.visible': false });
    this.saveData();
    this.renderAll();
    this.showToast('Saved ✓');

    // Handle chained edit (time → timeDesc)
    if (this._chainEdit) {
      const ch = this._chainEdit;
      this._chainEdit = null;
      const d2 = this.data.days[ch.di];
      setTimeout(() => {
        this.setData({
          editModal: { visible: true, field: ch.field, value: d2[ch.field], dayIndex: ch.di, actIndex: undefined }
        });
      }, 350);
    }
  },

  onEditModalCancel() {
    this._chainEdit = null;
    this.setData({ 'editModal.visible': false });
  },

  /* ========== ACTIVITY EDIT MODAL ========== */
  onActTimeInput(e) {
    this.setData({ 'actEditModal.time': e.detail.value });
  },
  onActDescInput(e) {
    this.setData({ 'actEditModal.desc': e.detail.value });
  },

  onActEditConfirm() {
    const { time, desc, dayIndex, actIndex, isNew } = this.data.actEditModal;
    if (!time.trim() && !desc.trim()) {
      this.setData({ 'actEditModal.visible': false });
      return;
    }

    const days = this.data.days;
    const d = days[dayIndex];
    if (!d) return;

    if (isNew) {
      d.activities.push({ time: time.trim() || 'Time', desc: desc.trim() || 'New activity' });
    } else {
      if (time.trim()) d.activities[actIndex].time = time.trim();
      if (desc.trim()) d.activities[actIndex].desc = desc.trim();
    }

    this.setData({ days, 'actEditModal.visible': false });
    this.saveData();
    this.renderAll();
    this.showToast(isNew ? 'Activity added ✓' : 'Saved ✓');
  },

  onActEditCancel() {
    this.setData({ 'actEditModal.visible': false });
  },

  /* ========== ACTIONS ========== */
  onAddActivity(e) {
    const di = parseInt(e.currentTarget.dataset.index);
    if (isNaN(di)) return;

    this.setData({
      actEditModal: {
        visible: true,
        time: '',
        desc: '',
        dayIndex: di,
        actIndex: -1,
        isNew: true
      }
    });
  },

  onDeleteActivity(e) {
    const di = parseInt(e.currentTarget.dataset.index);
    const ai = parseInt(e.currentTarget.dataset.act);
    if (isNaN(di) || isNaN(ai)) return;

    const days = this.data.days;
    if (days[di].activities.length <= 1) {
      this.showToast('Keep at least one activity');
      return;
    }

    wx.showModal({
      title: 'Delete this activity?',
      content: days[di].activities[ai].desc,
      success: (res) => {
        if (res.confirm) {
          days[di].activities.splice(ai, 1);
          this.setData({ days });
          this.saveData();
          this.renderAll();
          this.showToast('Activity removed ✓');
        }
      }
    });
  },

  onAddDay() {
    const days = this.data.days;
    days.push({
      date: 'New date', isArrival: false,
      timeLabel: 'Wake', timeIcon: '☀️', time: '9:00', timeDesc: 'Wake up',
      city: 'City', cityCoord: [34.62, 113.75],
      markerCoord: [34.62, 113.75], markerLabel: 'New city',
      image: '',
      activities: [{ time: 'Morning', desc: 'New activity' }],
      accommodation: 'Hotel'
    });
    this.setData({ days, activeDayFilter: days.length - 1 });
    this.saveData();
    this.renderAll();
    this.updateMap();
    this.showToast('Day added ✓');
  },

  onDeleteDay(e) {
    const di = parseInt(e.currentTarget.dataset.index);
    if (isNaN(di)) return;

    const days = this.data.days;
    if (days.length <= 1) {
      this.showToast('Keep at least one day');
      return;
    }

    wx.showModal({
      title: 'Delete this day?',
      content: days[di].date,
      success: (res) => {
        if (res.confirm) {
          days.splice(di, 1);
          this.setData({ days, activeDayFilter: 'all' });
          this.saveData();
          this.renderAll();
          this.updateMap();
          this.showToast('Day removed ✓');
        }
      }
    });
  },

  onLocateDay(e) {
    const di = parseInt(e.currentTarget.dataset.index);
    if (isNaN(di)) return;
    this.focusDayOnMap(di);
  },

  onReset() {
    wx.showModal({
      title: 'Reset itinerary?',
      content: 'Your edits will be lost and replaced with the default itinerary.',
      success: (res) => {
        if (res.confirm) {
          const copy = JSON.parse(JSON.stringify(DEFAULT_DATA));
          this.setData({
            days: copy,
            searchQuery: '',
            filteredCount: 0,
            activeDayFilter: 'all'
          });
          this.saveData();
          this.renderAll();
          this.updateMap();
          this.showAllMarkers();
          this.showToast('Itinerary reset ✓');
        }
      }
    });
  },

  /* ========== HELPERS ========== */
  showToast(msg) {
    this.setData({ toastMsg: msg, toastVisible: true });
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this.setData({ toastVisible: false });
    }, 2000);
  },

  onImageError(e) {
    // Hide broken images silently
  },

  noop() {
    // Prevent modal backdrop tap from closing
  }
});
