/*
 * ATAF-LandForm: DEM-based Multi-Criteria Geomorphological Classification
 * Study area = point drawn on the map + area in km2 (circle or square)
 * Paste into code.earthengine.google.com
 */

// =============================================================================
// PART 1: UI PANEL
// =============================================================================
var MIN_KM2 = 0.5, MAX_KM2 = 5000;

var lang = 'en';
var TEXT = {
  // key: [English, العربية]
  title:    ['ATAF-LandForm Classification', 'ATAF لتصنيف أشكال سطح الأرض'],
  subtitle: ['Multi-Criteria DEM-Based Terrain Classification', 'تصنيف التضاريس متعدد المعايير بالاعتماد على DEM'],
  hCenter:  ['1) Study Area Center', '1) مركز منطقة الدراسة'],
  draw:     ['📍 Draw point on map', '📍 ارسم نقطة على الخريطة'],
  clear:    ['🗑 Clear study area', '🗑 مسح منطقة الدراسة'],
  noPoint:  ['No point selected', 'لم يتم تحديد نقطة'],
  lon:      ['Lon', 'خط الطول'],
  lat:      ['Lat', 'دائرة العرض'],
  hArea:    ['2) Area (km²)', '2) المساحة (كم²)'],
  areaHint: ['e.g. 100', 'مثال: 100'],
  circle:   ['Circle', 'دائرة'],
  square:   ['Square', 'مربع'],
  hDem:     ['3) DEM Source', '3) مصدر نموذج الارتفاع الرقمي'],
  srtm:     ['SRTM 30m (USGS) — Default', 'SRTM 30م (USGS) — الافتراضي'],
  cop:      ['Copernicus GLO-30 (30m) — Recommended', 'Copernicus GLO-30 (30م) — موصى به'],
  alos:     ['ALOS AW3D30 (30m)', 'ALOS AW3D30 (30م)'],
  alos125:  ['ALOS AW3D30 (30m resampled to 12.5m)', 'ALOS AW3D30 (30م معاد تشكيلها إلى 12.5م)'],
  run:      ['▶ RUN CLASSIFICATION', '▶ تشغيل التصنيف'],
  credit:   ['This Framework Developed By : Asst.Prof. Dr. Sameer S. Akreyi @2026',
             'تم تطوير هذا الإطار بواسطة: أ.م.د. Sameer S. Akreyi @2026'],
  status:   ['Status: ', 'الحالة: '],
  start:    ['Draw a point to start', 'ارسم نقطة للبدء'],
  click:    ['Click on the map to place the center point', 'انقر على الخريطة لتحديد نقطة المركز'],
  areaRange:['Area must be between (km²): ', 'يجب أن تكون المساحة ضمن (كم²): '],
  ready:    ['Area ready. Press RUN. km² = ', 'المنطقة جاهزة، اضغط تشغيل. المساحة (كم²) = '],
  needPoint:['Draw a point on the map first', 'ارسم نقطة على الخريطة أولاً'],
  busy:     ['Processing...', 'جارٍ المعالجة...'],
  failed:   ['Failed: ', 'فشلت العملية: '],
  done:     ['Done! Map tiles may take a moment to load.', 'اكتمل التصنيف! قد يستغرق عرض الخريطة قليلاً.'],
  cleared:  ['Area cleared. Draw a new point.', 'تم مسح المنطقة. ارسم نقطة جديدة.'],
  dlClasses:['Download classes (GeoTIFF)', 'تحميل ملف الأصناف (GeoTIFF)'],
  dlColor:  ['Download colored map (GeoTIFF)', 'تحميل الخريطة الملونة (GeoTIFF)'],
  preparing:['Preparing: ', 'جارٍ التحضير: '],
  dlFail:   [': failed. Try a smaller area or a 30 m DEM. ', ': فشل. جرّب مساحة أصغر أو دقة 30 م. '],
  legend:   ['Geomorphological Units', 'الوحدات الجيومورفولوجية'],
  boundary: ['Study area boundary', 'حدود منطقة الدراسة'],
  center:   ['Center point', 'نقطة المركز'],
  lyrDem:   ['DEM', 'نموذج الارتفاع'],
  lyrSlope: ['Slope (%)', 'الانحدار (%)'],
  lyrTpi:   ['TPI Combined', 'مؤشر الموقع الطوبوغرافي'],
  lyrRelief:['Relative Relief', 'التضرس النسبي'],
  lyrUnits: ['Geomorphological Units', 'الوحدات الجيومورفولوجية']
};
function tr(key) { return TEXT[key][lang === 'ar' ? 1 : 0]; }

var mainPanel = ui.Panel({style: {width: '380px', padding: '12px'}});
var langSelect = ui.Select({
  items: [{label: 'English', value: 'en'}, {label: 'العربية', value: 'ar'}],
  value: 'en',
  style: {stretch: 'horizontal'}
});
mainPanel.add(ui.Label('Language / اللغة', {fontSize: '11px'}));
mainPanel.add(langSelect);

var textLabels = [];   // [label, key] pairs, re-translated on language change
function addText(key, style) {
  style.stretch = 'horizontal';
  var label = ui.Label(tr(key), style);
  textLabels.push([label, key]);
  mainPanel.add(label);
}
function addHeading(key) {
  addText(key, {fontWeight: 'bold', fontSize: '13px', margin: '8px 0 3px 0'});
}

addText('title', {fontWeight: 'bold', fontSize: '18px', color: '1a5276'});
addText('subtitle', {fontSize: '11px', color: '5d6d7e'});

addHeading('hCenter');
var drawButton = ui.Button({label: '📍 Draw point on map', style: {stretch: 'horizontal'}});
mainPanel.add(drawButton);
var clearButton = ui.Button({label: '🗑 Clear study area', style: {stretch: 'horizontal'}});
mainPanel.add(clearButton);
var pointLabel = ui.Label('No point selected', {fontSize: '11px', color: '7f8c8d'});
mainPanel.add(pointLabel);

addHeading('hArea');
var areaBox = ui.Textbox({value: '100', placeholder: 'e.g. 100', style: {stretch: 'horizontal'}});
mainPanel.add(areaBox);

var shapeSelect = ui.Select({
  items: [{label: 'Circle', value: 'circle'}, {label: 'Square', value: 'square'}],
  value: 'circle',
  style: {stretch: 'horizontal'}
});
mainPanel.add(shapeSelect);

addHeading('hDem');
var demSelect = ui.Select({
  items: [
    {label: 'SRTM 30m (USGS) — Default', value: 'SRTM'},
    {label: 'Copernicus GLO-30 (30m) — Recommended', value: 'COPERNICUS'},
    {label: 'ALOS AW3D30 (30m)', value: 'ALOS'},
    {label: 'ALOS AW3D30 (30m resampled to 12.5m)', value: 'ALOS_12_5'}
  ],
  value: 'SRTM',
  style: {stretch: 'horizontal'}
});
mainPanel.add(demSelect);

var statusLabel = ui.Label('', {fontWeight: 'bold', fontSize: '12px', padding: '8px',
  stretch: 'horizontal'});
mainPanel.add(statusLabel);

var runButton = ui.Button({label: '▶ RUN CLASSIFICATION', style: {stretch: 'horizontal'}});
mainPanel.add(runButton);

var downloadPanel = ui.Panel({style: {shown: false}});
mainPanel.add(downloadPanel);

addText('credit', {fontSize: '10px', color: '566573', fontStyle: 'italic', margin: '14px 0 0 0'});

ui.root.add(mainPanel);

Map.setControlVisibility({drawingToolsControl: false, fullscreenControl: false,
  mapTypeControl: false, scaleControl: true, zoomControl: true, layerList: true});
Map.setCenter(43.89, 36.74, 11);   // Akre

var drawingTools = Map.drawingTools();
drawingTools.setShown(false);
drawingTools.setLinked(false);
drawingTools.layers().reset();

// =============================================================================
// PART 2: LEGEND, STATE, HELPERS
// =============================================================================
var legendDefs = [
  {code: 1,  en: 'Level Plain (LP)',                  ar: 'سهل مستوٍ',               color: '1a9850'},
  {code: 2,  en: 'Nearly Flat Plain (NFP)',           ar: 'سهل شبه مستوٍ',           color: '66bd63'},
  {code: 3,  en: 'Undulating Plain (UP)',             ar: 'سهل متموج',               color: 'a6d96a'},
  {code: 4,  en: 'Rolling Plain (RP)',                ar: 'سهل متموج بشدة',          color: 'fdae61'},
  {code: 5,  en: 'Upper Convex Slope (UCS)',          ar: 'منحدر علوي محدب',         color: 'd73027'},
  {code: 6,  en: 'Lower Concave Slope (LCS)',         ar: 'منحدر سفلي مقعر',         color: '4575b4'},
  {code: 7,  en: 'Local Ridge (LR)',                  ar: 'نتوء محلي',               color: 'fee08b'},
  {code: 8,  en: 'Local Depression (LD)',             ar: 'منخفض محلي',              color: '313695'},
  {code: 9,  en: 'Drainage Swale (DS)',               ar: 'مجرى تصريف',              color: '08306b'},
  {code: 10, en: 'Footslope Depositional Zone (FDZ)', ar: 'منطقة ترسيب سفح المنحدر', color: '732a88'}
];
var palette = legendDefs.map(function(d) { return d.color; });

var g_point = null, g_classification = null, g_aoi = null;
var g_demName = '', g_scale = 30;
var g_runId = 0;   // ignores callbacks from older runs

var g_status = {key: 'start', isError: false, extra: ''};
var g_coords = null, g_legend = null, g_links = [];

function renderStatus() {
  statusLabel.setValue(tr('status') + tr(g_status.key) + g_status.extra);
  statusLabel.style().set({color: g_status.isError ? 'c0392b' : '1e8449',
    backgroundColor: g_status.isError ? 'fadbd8' : 'eafaf1'});
}

function updateStatus(key, isError, extra) {
  g_status = {key: key, isError: isError, extra: String(extra || '')};
  renderStatus();
}

function buildLegend() {
  var panel = ui.Panel({style: {position: 'bottom-left', padding: '8px 12px'}});
  panel.add(ui.Label(tr('legend'), {fontWeight: 'bold', fontSize: '12px'}));
  legendDefs.forEach(function(item) {
    var box = ui.Label('', {backgroundColor: '#' + item.color, padding: '7px',
      margin: '2px 6px 2px 0', border: '1px solid #999'});
    var text = ui.Label(item.code + ': ' + (lang === 'ar' ? item.ar : item.en),
      {fontSize: '10px', margin: '3px 0'});
    panel.add(ui.Panel([box, text], ui.Panel.Layout.flow('horizontal')));
  });
  g_legend = panel;
  Map.add(panel);
}

function clearResults() {
  g_runId++;
  g_classification = null;
  Map.layers().reset();
  Map.widgets().reset();
  g_legend = null;
  g_links = [];
  downloadPanel.clear();
  downloadPanel.style().set('shown', false);
}

// Read the area (accepts Arabic digits and comma decimals)
function readArea() {
  var text = (areaBox.getValue() || '').trim()
    .replace(/[٠-٩]/g, function(d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })
    .replace(/[,٫]/g, '.');
  var km2 = Number(text);
  return (km2 >= MIN_KM2 && km2 <= MAX_KM2) ? km2 : null;
}

// Build the study area around the drawn point
function buildAOI(km2) {
  var m2 = km2 * 1e6;
  if (shapeSelect.getValue() === 'square') {
    return g_point.buffer(Math.sqrt(m2) / 2, 1).bounds(1);
  }
  return g_point.buffer(Math.sqrt(m2 / Math.PI), 1);
}

function addOutline(aoi) {
  var outline = ee.FeatureCollection([ee.Feature(aoi)])
    .style({color: 'ff0000', fillColor: '00000000', width: 2});
  Map.addLayer(outline, {}, tr('boundary'));
  Map.addLayer(g_point, {color: 'ff0000'}, tr('center'));
}

function preview() {
  if (!g_point) return;
  clearResults();
  var km2 = readArea();
  if (km2 === null) {
    updateStatus('areaRange', true, MIN_KM2 + ' - ' + MAX_KM2);
    return;
  }
  var aoi = buildAOI(km2);
  addOutline(aoi);
  Map.centerObject(aoi);
  updateStatus('ready', false, km2);
}

// =============================================================================
// PART 3: DRAWING THE POINT
// =============================================================================
drawButton.onClick(function() {
  clearResults();
  drawingTools.layers().reset();
  drawingTools.setShape('point');
  drawingTools.draw();
  updateStatus('click', false);
});

drawingTools.onDraw(function(geometry) {
  g_point = geometry;
  g_coords = null;
  drawingTools.stop();
  drawingTools.layers().reset();
  geometry.coordinates().evaluate(function(c) {
    if (!c || !g_point) return;
    g_coords = c;
    renderPoint();
  });
  preview();
});

// Remove the drawn point, boundary, results and legend
clearButton.onClick(function() {
  drawingTools.stop();
  drawingTools.layers().reset();
  g_point = null;
  g_aoi = null;
  g_coords = null;
  clearResults();
  renderPoint();
  updateStatus('cleared', false);
});

areaBox.onChange(preview);
shapeSelect.onChange(preview);

// =============================================================================
// PART 4: TERRAIN FUNCTIONS
// =============================================================================
// Curvature (Zevenbergen & Thorne, 1987)
function curvature(image, cellsize) {
  function conv(weights, divisor) {
    return image.convolve(ee.Kernel.fixed(3, 3, weights)).divide(divisor);
  }
  var c2 = cellsize * cellsize;
  var Zxx = conv([[1,-2,1],[1,-2,1],[1,-2,1]], c2);
  var Zyy = conv([[1,1,1],[-2,-2,-2],[1,1,1]], c2);
  var Zxy = conv([[1,0,-1],[0,0,0],[-1,0,1]], 4 * c2);
  var Zx  = conv([[-1,0,1],[-1,0,1],[-1,0,1]], 6 * cellsize);
  var Zy  = conv([[-1,-1,-1],[0,0,0],[1,1,1]], 6 * cellsize);

  var p = Zx.pow(2).add(Zy.pow(2));
  var q = p.add(1);
  var cross = Zxy.multiply(Zx).multiply(Zy).multiply(2);

  var profile = Zxx.multiply(Zx.pow(2)).add(Zyy.multiply(Zy.pow(2))).add(cross)
    .divide(p.multiply(q.pow(1.5)).max(1e-9)).rename('profile_curvature');
  var plan = Zxx.multiply(Zy.pow(2)).subtract(cross).add(Zyy.multiply(Zx.pow(2)))
    .divide(p.pow(1.5).max(1e-9)).rename('plan_curvature');

  return profile.addBands(plan);
}

function tpiAt(img, radius) {
  return img.subtract(img.reduceNeighborhood({
    reducer: ee.Reducer.mean(), kernel: ee.Kernel.circle(radius, 'meters')
  })).rename('tpi_' + radius);
}

function loadDEM(source, region) {
  var proj30 = {crs: 'EPSG:4326', scale: 30};
  if (source === 'COPERNICUS') {
    g_demName = 'Copernicus_GLO30'; g_scale = 30;
    return ee.ImageCollection('COPERNICUS/DEM/GLO30').filterBounds(region)
      .select('DEM').mosaic().reproject(proj30).clip(region);
  }
  if (source === 'ALOS' || source === 'ALOS_12_5') {
    var alos = ee.ImageCollection('JAXA/ALOS/AW3D30/V3_2').filterBounds(region)
      .select('DSM').mosaic();
    if (source === 'ALOS') {
      g_demName = 'ALOS_AW3D30'; g_scale = 30;
      return alos.reproject(proj30).clip(region);
    }
    g_demName = 'ALOS_12_5m'; g_scale = 12.5;
    return alos.resample('bilinear')
      .reproject({crs: 'EPSG:4326', scale: 12.5}).clip(region);
  }
  g_demName = 'SRTM_30m'; g_scale = 30;
  return ee.Image('USGS/SRTMGL1_003').clip(region);
}

// =============================================================================
// PART 5: CLASSIFICATION
// =============================================================================
function runClassification() {
  if (!g_point) { updateStatus('needPoint', true); return; }
  var km2 = readArea();
  if (km2 === null) {
    updateStatus('areaRange', true, MIN_KM2 + ' - ' + MAX_KM2);
    return;
  }

  clearResults();
  var runId = g_runId;
  updateStatus('busy', false);

  var aoi = buildAOI(km2);
  g_aoi = aoi;
  Map.centerObject(aoi);

  // DEM is loaded 1.1 km beyond the AOI so TPI/relief stay valid at the edges
  var demWide = loadDEM(demSelect.getValue(), aoi.buffer(1100, 10));
  var dem = demWide.clip(aoi);

  var slopeDeg = ee.Terrain.slope(demWide);
  var slopeRad = slopeDeg.multiply(Math.PI / 180);
  var slopePct = slopeRad.tan().multiply(100).rename('slope_pct').clip(aoi);

  var curv = curvature(demWide, g_scale).clip(aoi);
  var profileCurv = curv.select('profile_curvature');
  var planCurv = curv.select('plan_curvature');

  var tpi = tpiAt(demWide, 100).add(tpiAt(demWide, 300)).add(tpiAt(demWide, 1000))
    .divide(3).rename('tpi_combined').clip(aoi);

  var kernel = ee.Kernel.circle(300, 'meters');
  var relief = demWide.reduceNeighborhood({reducer: ee.Reducer.max(), kernel: kernel})
    .subtract(demWide.reduceNeighborhood({reducer: ee.Reducer.min(), kernel: kernel}))
    .rename('relative_relief').clip(aoi);

  var twi = ee.Image(1).divide(slopeRad.tan().max(0.01))
    .add(tpi.multiply(-1).max(0)).log().rename('twi_approx').clip(aoi);

  // Percentile thresholds computed inside the drawn area only
  var stats = slopePct.rename('slope').addBands(tpi).addBands(relief).addBands(twi)
    .reduceRegion({
      reducer: ee.Reducer.percentile([25, 50, 75, 90])
        .combine(ee.Reducer.mean(), '', true)
        .combine(ee.Reducer.stdDev(), '', true),
      geometry: aoi,
      scale: g_scale,
      maxPixels: 1e10,
      bestEffort: true,
      tileScale: g_scale <= 15 ? 8 : 4
    });

  function num(key) {
    var v = stats.get(key);
    return ee.Number(ee.Algorithms.If(ee.Algorithms.IsEqual(v, null), 0, v));
  }

  var slopeP25 = num('slope_p25'), slopeP50 = num('slope_p50'), slopeP75 = num('slope_p75');
  var rrP25 = num('relative_relief_p25'), rrP50 = num('relative_relief_p50'),
      rrP75 = num('relative_relief_p75');
  var twiP75 = num('twi_approx_p75'), twiP90 = num('twi_approx_p90');
  var tpiZ = tpi.subtract(num('tpi_combined_mean'))
    .divide(num('tpi_combined_stdDev').max(0.001));

  // 10 units, original priority order
  var c = ee.Image(0).rename('landform');
  function assign(condition, code) {
    c = c.where(condition.and(c.eq(0)), code);
  }
  assign(tpiZ.lt(-1).and(planCurv.gt(0)).and(twi.gt(twiP90)), 9);
  assign(tpiZ.lt(-1).and(twi.gt(twiP75)), 8);
  assign(tpiZ.gt(1), 7);
  assign(slopePct.gt(slopeP50).and(profileCurv.gt(0)).and(tpiZ.lt(0)), 6);
  assign(slopePct.gt(slopeP50).and(profileCurv.lt(0)).and(tpiZ.gt(0)), 5);
  assign(slopePct.lte(slopeP25).and(profileCurv.gt(0)).and(twi.gt(twiP75)), 10);
  assign(slopePct.gt(slopeP75).and(relief.gt(rrP75)), 4);
  assign(slopePct.gt(slopeP50).and(slopePct.lte(slopeP75))
    .and(relief.gt(rrP50)).and(relief.lte(rrP75)), 3);
  assign(slopePct.gt(slopeP25).and(slopePct.lte(slopeP50))
    .and(relief.gt(rrP25)).and(relief.lte(rrP50)), 2);
  assign(slopePct.lte(slopeP25).and(relief.lte(rrP25)), 1);

  var classified = c.where(c.eq(0), 2)   // edge fallback
    .updateMask(dem.mask()).clip(aoi).toByte().rename('landform');

  Map.addLayer(dem, {min: 0, max: 2000,
    palette: ['blue','green','yellow','brown','white']}, tr('lyrDem'), false);
  Map.addLayer(slopePct, {min: 0, max: 30,
    palette: ['ffffcc','f1b973','de4968','921e6e','440154']}, tr('lyrSlope'), false);
  Map.addLayer(tpi, {min: -20, max: 20,
    palette: ['d73027','fc8d59','fee090','e0f3f8','91bfdb','4575b4']}, tr('lyrTpi'), false);
  Map.addLayer(relief, {min: 0, max: 50,
    palette: ['440154','31688e','35b779','fde725']}, tr('lyrRelief'), false);
  Map.addLayer(classified, {min: 1, max: 10, palette: palette}, tr('lyrUnits'));
  addOutline(aoi);
  buildLegend();

  // Report success only after the server has actually computed the thresholds
  stats.evaluate(function(result, error) {
    if (runId !== g_runId) return;
    if (error || !result || result.slope_p50 === null) {
      updateStatus('failed', true, error || 'No DEM data');
      return;
    }
    g_classification = classified;
    showDownloadLinks(classified, aoi, runId);
    updateStatus('done', false);
  });
}

// =============================================================================
// PART 6: DIRECT DOWNLOAD (works in the Code Editor and in a published App)
// =============================================================================
function renderLink(link) {
  var text = tr(link.key);
  if (link.state === 'ready') {
    link.label.setValue('⬇ ' + text);
  } else if (link.state === 'failed') {
    link.label.setValue(text + tr('dlFail') + link.error);
  } else {
    link.label.setValue(tr('preparing') + text);
  }
}

function addDownloadLink(key, image, name, region, runId) {
  var label = ui.Label('', {fontSize: '12px'});
  var link = {label: label, key: key, state: 'wait', error: ''};
  g_links.push(link);
  renderLink(link);
  downloadPanel.add(label);
  image.getDownloadURL({
    name: name,
    scale: g_scale,
    region: region,
    crs: 'EPSG:4326',
    format: 'GEO_TIFF'
  }, function(url, error) {
    if (runId !== g_runId) return;
    if (error || !url) {
      link.state = 'failed';
      link.error = String(error || '');
      label.style().set('color', 'c0392b');
    } else {
      link.state = 'ready';
      label.setUrl(url);
      label.style().set('color', '1a73e8');
    }
    renderLink(link);
  });
}

function showDownloadLinks(image, region, runId) {
  downloadPanel.clear();
  downloadPanel.style().set('shown', true);
  addDownloadLink('dlClasses', image,
    'landform_classes_' + g_demName, region, runId);
  addDownloadLink('dlColor',
    image.visualize({min: 1, max: 10, palette: palette}),
    'landform_colored_' + g_demName, region, runId);
}

runButton.onClick(runClassification);

// =============================================================================
// PART 7: LANGUAGE SWITCHING
// =============================================================================
function renderPoint() {
  pointLabel.setValue(g_coords
    ? tr('lon') + ': ' + g_coords[0].toFixed(5) + ' , ' + tr('lat') + ': ' + g_coords[1].toFixed(5)
    : tr('noPoint'));
}

function relabel(select, keys) {
  var current = select.getValue();
  select.items().reset(keys.map(function(k) { return {label: tr(k[0]), value: k[1]}; }));
  select.setValue(current, false);
}

function applyLanguage() {
  var align = lang === 'ar' ? 'right' : 'left';
  textLabels.forEach(function(pair) {
    pair[0].setValue(tr(pair[1]));
    pair[0].style().set('textAlign', align);
  });
  [pointLabel, statusLabel].forEach(function(l) {
    l.style().set({textAlign: align, stretch: 'horizontal'});
  });
  drawButton.setLabel(tr('draw'));
  clearButton.setLabel(tr('clear'));
  runButton.setLabel(tr('run'));
  areaBox.setPlaceholder(tr('areaHint'));
  relabel(shapeSelect, [['circle', 'circle'], ['square', 'square']]);
  relabel(demSelect, [['srtm', 'SRTM'], ['cop', 'COPERNICUS'], ['alos', 'ALOS'], ['alos125', 'ALOS_12_5']]);
  renderPoint();
  renderStatus();
  g_links.forEach(renderLink);
  if (g_legend) {
    Map.remove(g_legend);
    buildLegend();
  }
  // Rename existing map layers
  Map.layers().forEach(function(layer) {
    var name = layer.getName();
    Object.keys(TEXT).forEach(function(k) {
      if (TEXT[k][0] === name || TEXT[k][1] === name) layer.setName(tr(k));
    });
  });
}

langSelect.onChange(function(value) {
  lang = value;
  applyLanguage();
});
applyLanguage();
