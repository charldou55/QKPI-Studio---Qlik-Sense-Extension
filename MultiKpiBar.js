define(["qlik"], function (qlik) {
  "use strict";

  var STYLE_ID = "mkb-style-v335";
  var visualClipboard=null, CLIPBOARD_MS=20*60*1000;
  var editorFrames=new WeakMap(), arrivals=new WeakMap(), forcedEditorPaint={};
  function scheduleEditor(frame) {
    if(!frame||!frame.pending||frame.timer||(!frame.refresh&&frame.dialog.open))return;
    frame.timer=setTimeout(function(){
      frame.timer=null;
      if(editorFrames.get(frame.host)!==frame||frame.host.isConnected===false||
         !frame.pending||(!frame.refresh&&frame.dialog.open))return;
      var replay=frame.pending;
      frame.pending=null;
      frame.refresh=false;
      Promise.resolve().then(replay).catch(function(){});
    },35);
  }
  function deferEditor(host,self,element,layout,force,sequence) {
    var frame=editorFrames.get(host);
    if(force!==forcedEditorPaint&&frame&&frame.dialog.open&&mode(self)==="edit"&&
       frame.objectId===objectKey(layout)&&host.isConnected!==false){
      frame.latest=layout;
      frame.pending=function(){
        if(editorFrames.get(host)!==frame||arrivals.get(host)!==sequence||host.isConnected===false)return true;
        return extension.paint.call(self,element,layout,forcedEditorPaint,sequence);
      };
      scheduleEditor(frame);
      return true;
    }
    return false;
  }
  function refreshEditorAfterSave(host) {
    var frame=editorFrames.get(host);
    if(frame&&frame.dialog.open){frame.refresh=true;scheduleEditor(frame);}
  }
  function shieldEditorEvents(dialog) {
    // Qlik's edit surface also watches mouse, keyboard and focus events.
    // Let native dialog controls handle them first, then stop bubbling out.
    ["pointerdown","pointerup","mousedown","mouseup","click","dblclick","contextmenu",
     "touchstart","touchend","wheel","keydown","keyup","input","change","focusin","focusout","dragstart","dragover","drop","dragend","dragleave"].forEach(function(name){
      dialog.addEventListener(name,function(event){
        if(event&&typeof event.stopPropagation==="function")event.stopPropagation();
      });
    });
  }
  var LUCIDE={"a-arrow-down":["<path d=\"M3.5 13h6\"/><path d=\"m2 16 4.5-9 4.5 9\"/><path d=\"M18 7v9\"/><path d=\"m14 12 4 4 4-4\"/>","letter font size text formatting smaller"],"a-arrow-up":["<path d=\"M3.5 13h6\"/><path d=\"m2 16 4.5-9 4.5 9\"/><path d=\"M18 16V7\"/><path d=\"m14 11 4-4 4 4\"/>","letter font size text formatting larger bigger"],"a-large-small":["<path d=\"M21 14h-5\"/><path d=\"M16 16v-3.5a2.5 2.5 0 0 1 5 0V16\"/><path d=\"M4.5 13h6\"/><path d=\"m3 16 4.5-9 4.5 9\"/>","letter font size text formatting"],"accessibility":["<circle cx=\"16\" cy=\"4\" r=\"1\"/><path d=\"m18 19 1-7-6 1\"/><path d=\"m5 8 3-3 5.5 3-2.36 3.5\"/><path d=\"M4.24 14.5a5 5 0 0 0 6.88 6\"/><path d=\"M13.76 17.5a5 5 0 0 0-6.88-6\"/>","disability disabled dda wheelchair"],"activity":["<path d=\"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2\"/>","pulse action motion movement exercise fitness healthcare heart rate monitor vital signs vitals emergency room er intensive care hospital defibrillator earthquake siesmic magnitude richter scale aftershock tremor shockwave audio waveform"],"air-vent":["<path d=\"M6 12H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2\"/><path d=\"M6 8h12\"/><path d=\"M18.3 17.7a2.5 2.5 0 0 1-3.16 3.83 2.53 2.53 0 0 1-1.14-2V12\"/><path d=\"M6.6 15.6A2 2 0 1 0 10 17v-5\"/>","air conditioner ac central air cooling climate-control"],"airplay":["<path d=\"M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1\"/><path d=\"m12 15 5 6H7Z\"/>","stream cast mirroring screen monitor macos osx"],"alarm-clock":["<circle cx=\"12\" cy=\"13\" r=\"8\"/><path d=\"M12 9v4l2 2\"/><path d=\"M5 3 2 6\"/><path d=\"m22 6-3-3\"/><path d=\"M6.38 18.7 4 21\"/><path d=\"M17.64 18.67 20 21\"/>","morning"],"alarm-clock-check":["<circle cx=\"12\" cy=\"13\" r=\"8\"/><path d=\"M5 3 2 6\"/><path d=\"m22 6-3-3\"/><path d=\"M6.38 18.7 4 21\"/><path d=\"M17.64 18.67 20 21\"/><path d=\"m9 13 2 2 4-4\"/>","done todo tick complete task"],"alarm-clock-minus":["<circle cx=\"12\" cy=\"13\" r=\"8\"/><path d=\"M5 3 2 6\"/><path d=\"m22 6-3-3\"/><path d=\"M6.38 18.7 4 21\"/><path d=\"M17.64 18.67 20 21\"/><path d=\"M9 13h6\"/>","remove"],"alarm-clock-off":["<path d=\"M6.87 6.87a8 8 0 1 0 11.26 11.26\"/><path d=\"M19.9 14.25a8 8 0 0 0-9.15-9.15\"/><path d=\"m22 6-3-3\"/><path d=\"M6.26 18.67 4 21\"/><path d=\"m2 2 20 20\"/><path d=\"M4 4 2 6\"/>","morning turn-off"],"alarm-clock-plus":["<circle cx=\"12\" cy=\"13\" r=\"8\"/><path d=\"M5 3 2 6\"/><path d=\"m22 6-3-3\"/><path d=\"M6.38 18.7 4 21\"/><path d=\"M17.64 18.67 20 21\"/><path d=\"M12 10v6\"/><path d=\"M9 13h6\"/>","add"],"alarm-smoke":["<path d=\"M11 21c0-2.5 2-2.5 2-5\"/><path d=\"M16 21c0-2.5 2-2.5 2-5\"/><path d=\"m19 8-.8 3a1.25 1.25 0 0 1-1.2 1H7a1.25 1.25 0 0 1-1.2-1L5 8\"/><path d=\"M21 3a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1z\"/><path d=\"M6 21c0-2.5 2-2.5 2-5\"/>","fire alert warning detector carbon monoxide safety equipment amenities"],"album":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><polyline points=\"11 3 11 11 14 8 17 11 17 3\"/>","photo book"],"align-center":["<path d=\"M17 12H7\"/><path d=\"M19 18H5\"/><path d=\"M21 6H3\"/>","text alignment center"],"align-center-horizontal":["<path d=\"M2 12h20\"/><path d=\"M10 16v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4\"/><path d=\"M10 8V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v4\"/><path d=\"M20 16v1a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-1\"/><path d=\"M14 8V7c0-1.1.9-2 2-2h2a2 2 0 0 1 2 2v1\"/>","items flex justify"],"align-center-vertical":["<path d=\"M12 2v20\"/><path d=\"M8 10H4a2 2 0 0 1-2-2V6c0-1.1.9-2 2-2h4\"/><path d=\"M16 10h4a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-4\"/><path d=\"M8 20H7a2 2 0 0 1-2-2v-2c0-1.1.9-2 2-2h1\"/><path d=\"M16 14h1a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-1\"/>","items flex justify"],"align-end-horizontal":["<rect width=\"6\" height=\"16\" x=\"4\" y=\"2\" rx=\"2\"/><rect width=\"6\" height=\"9\" x=\"14\" y=\"9\" rx=\"2\"/><path d=\"M22 22H2\"/>","items bottom flex justify"],"align-end-vertical":["<rect width=\"16\" height=\"6\" x=\"2\" y=\"4\" rx=\"2\"/><rect width=\"9\" height=\"6\" x=\"9\" y=\"14\" rx=\"2\"/><path d=\"M22 22V2\"/>","items right flex justify"],"align-horizontal-distribute-center":["<rect width=\"6\" height=\"14\" x=\"4\" y=\"5\" rx=\"2\"/><rect width=\"6\" height=\"10\" x=\"14\" y=\"7\" rx=\"2\"/><path d=\"M17 22v-5\"/><path d=\"M17 7V2\"/><path d=\"M7 22v-3\"/><path d=\"M7 5V2\"/>","items flex justify space evenly around"],"align-horizontal-distribute-end":["<rect width=\"6\" height=\"14\" x=\"4\" y=\"5\" rx=\"2\"/><rect width=\"6\" height=\"10\" x=\"14\" y=\"7\" rx=\"2\"/><path d=\"M10 2v20\"/><path d=\"M20 2v20\"/>","right items flex justify"],"align-horizontal-distribute-start":["<rect width=\"6\" height=\"14\" x=\"4\" y=\"5\" rx=\"2\"/><rect width=\"6\" height=\"10\" x=\"14\" y=\"7\" rx=\"2\"/><path d=\"M4 2v20\"/><path d=\"M14 2v20\"/>","left items flex justify"],"align-horizontal-justify-center":["<rect width=\"6\" height=\"14\" x=\"2\" y=\"5\" rx=\"2\"/><rect width=\"6\" height=\"10\" x=\"16\" y=\"7\" rx=\"2\"/><path d=\"M12 2v20\"/>","center items flex justify"],"align-horizontal-justify-end":["<rect width=\"6\" height=\"14\" x=\"2\" y=\"5\" rx=\"2\"/><rect width=\"6\" height=\"10\" x=\"12\" y=\"7\" rx=\"2\"/><path d=\"M22 2v20\"/>","right items flex justify"],"align-horizontal-justify-start":["<rect width=\"6\" height=\"14\" x=\"6\" y=\"5\" rx=\"2\"/><rect width=\"6\" height=\"10\" x=\"16\" y=\"7\" rx=\"2\"/><path d=\"M2 2v20\"/>","left items flex justify"],"align-horizontal-space-around":["<rect width=\"6\" height=\"10\" x=\"9\" y=\"7\" rx=\"2\"/><path d=\"M4 22V2\"/><path d=\"M20 22V2\"/>","center items flex justify distribute between"],"align-horizontal-space-between":["<rect width=\"6\" height=\"14\" x=\"3\" y=\"5\" rx=\"2\"/><rect width=\"6\" height=\"10\" x=\"15\" y=\"7\" rx=\"2\"/><path d=\"M3 2v20\"/><path d=\"M21 2v20\"/>","around items bottom flex justify"],"align-justify":["<path d=\"M3 12h18\"/><path d=\"M3 18h18\"/><path d=\"M3 6h18\"/>","text alignment justified menu list"],"align-left":["<path d=\"M15 12H3\"/><path d=\"M17 18H3\"/><path d=\"M21 6H3\"/>","text alignment left list"],"align-right":["<path d=\"M21 12H9\"/><path d=\"M21 18H7\"/><path d=\"M21 6H3\"/>","text alignment right"],"align-start-horizontal":["<rect width=\"6\" height=\"16\" x=\"4\" y=\"6\" rx=\"2\"/><rect width=\"6\" height=\"9\" x=\"14\" y=\"6\" rx=\"2\"/><path d=\"M22 2H2\"/>","top items flex justify"],"align-start-vertical":["<rect width=\"9\" height=\"6\" x=\"6\" y=\"14\" rx=\"2\"/><rect width=\"16\" height=\"6\" x=\"6\" y=\"4\" rx=\"2\"/><path d=\"M2 2v20\"/>","left items flex justify"],"align-vertical-distribute-center":["<path d=\"M22 17h-3\"/><path d=\"M22 7h-5\"/><path d=\"M5 17H2\"/><path d=\"M7 7H2\"/><rect x=\"5\" y=\"14\" width=\"14\" height=\"6\" rx=\"2\"/><rect x=\"7\" y=\"4\" width=\"10\" height=\"6\" rx=\"2\"/>","items flex justify space evenly around"],"align-vertical-distribute-end":["<rect width=\"14\" height=\"6\" x=\"5\" y=\"14\" rx=\"2\"/><rect width=\"10\" height=\"6\" x=\"7\" y=\"4\" rx=\"2\"/><path d=\"M2 20h20\"/><path d=\"M2 10h20\"/>","bottom items flex justify"],"align-vertical-distribute-start":["<rect width=\"14\" height=\"6\" x=\"5\" y=\"14\" rx=\"2\"/><rect width=\"10\" height=\"6\" x=\"7\" y=\"4\" rx=\"2\"/><path d=\"M2 14h20\"/><path d=\"M2 4h20\"/>","top items flex justify"],"align-vertical-justify-center":["<rect width=\"14\" height=\"6\" x=\"5\" y=\"16\" rx=\"2\"/><rect width=\"10\" height=\"6\" x=\"7\" y=\"2\" rx=\"2\"/><path d=\"M2 12h20\"/>","center items flex justify distribute between"],"align-vertical-justify-end":["<rect width=\"14\" height=\"6\" x=\"5\" y=\"12\" rx=\"2\"/><rect width=\"10\" height=\"6\" x=\"7\" y=\"2\" rx=\"2\"/><path d=\"M2 22h20\"/>","bottom items flex justify distribute between"],"align-vertical-justify-start":["<rect width=\"14\" height=\"6\" x=\"5\" y=\"16\" rx=\"2\"/><rect width=\"10\" height=\"6\" x=\"7\" y=\"6\" rx=\"2\"/><path d=\"M2 2h20\"/>","top items flex justify distribute between"],"align-vertical-space-around":["<rect width=\"10\" height=\"6\" x=\"7\" y=\"9\" rx=\"2\"/><path d=\"M22 20H2\"/><path d=\"M22 4H2\"/>","center items flex justify distribute between"],"align-vertical-space-between":["<rect width=\"14\" height=\"6\" x=\"5\" y=\"15\" rx=\"2\"/><rect width=\"10\" height=\"6\" x=\"7\" y=\"3\" rx=\"2\"/><path d=\"M2 21h20\"/><path d=\"M2 3h20\"/>","center items flex justify distribute between"],"ambulance":["<path d=\"M10 10H6\"/><path d=\"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2\"/><path d=\"M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.502l-1.539-3.076A1 1 0 0 0 16.382 8H14\"/><path d=\"M8 8v4\"/><path d=\"M9 18h6\"/><circle cx=\"17\" cy=\"18\" r=\"2\"/><circle cx=\"7\" cy=\"18\" r=\"2\"/>","ambulance emergency medical vehicle siren healthcare transportation rescue urgent first aid"],"ampersand":["<path d=\"M17.5 12c0 4.4-3.6 8-8 8A4.5 4.5 0 0 1 5 15.5c0-6 8-4 8-8.5a3 3 0 1 0-6 0c0 3 2.5 8.5 12 13\"/><path d=\"M16 12h3\"/>","and typography operator join concatenate code &"],"ampersands":["<path d=\"M10 17c-5-3-7-7-7-9a2 2 0 0 1 4 0c0 2.5-5 2.5-5 6 0 1.7 1.3 3 3 3 2.8 0 5-2.2 5-5\"/><path d=\"M22 17c-5-3-7-7-7-9a2 2 0 0 1 4 0c0 2.5-5 2.5-5 6 0 1.7 1.3 3 3 3 2.8 0 5-2.2 5-5\"/>","and operator then code &&"],"amphora":["<path d=\"M10 2v5.632c0 .424-.272.795-.653.982A6 6 0 0 0 6 14c.006 4 3 7 5 8\"/><path d=\"M10 5H8a2 2 0 0 0 0 4h.68\"/><path d=\"M14 2v5.632c0 .424.272.795.652.982A6 6 0 0 1 18 14c0 4-3 7-5 8\"/><path d=\"M14 5h2a2 2 0 0 1 0 4h-.68\"/><path d=\"M18 22H6\"/><path d=\"M9 2h6\"/>","pottery artifact artefact vase ceramics clay archaeology museum wine oil"],"anchor":["<path d=\"M12 22V8\"/><path d=\"M5 12H2a10 10 0 0 0 20 0h-3\"/><circle cx=\"12\" cy=\"5\" r=\"3\"/>","ship"],"angry":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M16 16s-1.5-2-4-2-4 2-4 2\"/><path d=\"M7.5 8 10 9\"/><path d=\"m14 9 2.5-1\"/><path d=\"M9 10h.01\"/><path d=\"M15 10h.01\"/>","emoji anger face emotion"],"annoyed":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M8 15h8\"/><path d=\"M8 9h2\"/><path d=\"M14 9h2\"/>","emoji nuisance face emotion"],"antenna":["<path d=\"M2 12 7 2\"/><path d=\"m7 12 5-10\"/><path d=\"m12 12 5-10\"/><path d=\"m17 12 5-10\"/><path d=\"M4.5 7h15\"/><path d=\"M12 16v6\"/>","signal connection connectivity tv television broadcast live frequency tune scan channels aerial receiver transmission transducer terrestrial satellite cable"],"anvil":["<path d=\"M7 10H6a4 4 0 0 1-4-4 1 1 0 0 1 1-1h4\"/><path d=\"M7 5a1 1 0 0 1 1-1h13a1 1 0 0 1 1 1 7 7 0 0 1-7 7H8a1 1 0 0 1-1-1z\"/><path d=\"M9 12v5\"/><path d=\"M15 12v5\"/><path d=\"M5 20a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3 1 1 0 0 1-1 1H6a1 1 0 0 1-1-1\"/>","metal iron alloy materials heavy weight blacksmith forge acme"],"aperture":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m14.31 8 5.74 9.94\"/><path d=\"M9.69 8h11.48\"/><path d=\"m7.38 12 5.74-9.94\"/><path d=\"M9.69 16 3.95 6.06\"/><path d=\"M14.31 16H2.83\"/><path d=\"m16.62 12-5.74 9.94\"/>","camera photo pictures shutter exposure"],"app-window":["<rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\"/><path d=\"M10 4v4\"/><path d=\"M2 8h20\"/><path d=\"M6 4v4\"/>","application menu bar pane executable"],"app-window-mac":["<rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"/><path d=\"M6 8h.01\"/><path d=\"M10 8h.01\"/><path d=\"M14 8h.01\"/>","application menu bar pane preferences macos osx executable"],"apple":["<path d=\"M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z\"/><path d=\"M10 2c1 .5 2 2 2 5\"/>","fruit food"],"archive":["<rect width=\"20\" height=\"5\" x=\"2\" y=\"3\" rx=\"1\"/><path d=\"M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8\"/><path d=\"M10 12h4\"/>","index backup box storage records"],"archive-restore":["<rect width=\"20\" height=\"5\" x=\"2\" y=\"3\" rx=\"1\"/><path d=\"M4 8v11a2 2 0 0 0 2 2h2\"/><path d=\"M20 8v11a2 2 0 0 1-2 2h-2\"/><path d=\"m9 15 3-3 3 3\"/><path d=\"M12 12v9\"/>","unarchive index backup box storage records"],"archive-x":["<rect width=\"20\" height=\"5\" x=\"2\" y=\"3\" rx=\"1\"/><path d=\"M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8\"/><path d=\"m9.5 17 5-5\"/><path d=\"m9.5 12 5 5\"/>","index backup box storage records junk"],"armchair":["<path d=\"M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3\"/><path d=\"M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z\"/><path d=\"M5 18v2\"/><path d=\"M19 18v2\"/>","sofa furniture leisure lounge loveseat couch"],"arrow-big-down":["<path d=\"M15 6v6h4l-7 7-7-7h4V6h6z\"/>","backwards reverse direction south"],"arrow-big-down-dash":["<path d=\"M15 5H9\"/><path d=\"M15 9v3h4l-7 7-7-7h4V9z\"/>","backwards reverse slow direction south download"],"arrow-big-left":["<path d=\"M18 15h-6v4l-7-7 7-7v4h6v6z\"/>","previous back direction west indicate turn"],"arrow-big-left-dash":["<path d=\"M19 15V9\"/><path d=\"M15 15h-3v4l-7-7 7-7v4h3v6z\"/>","previous back direction west turn corner"],"arrow-big-right":["<path d=\"M6 9h6V5l7 7-7 7v-4H6V9z\"/>","next forward direction east indicate turn"],"arrow-big-right-dash":["<path d=\"M5 9v6\"/><path d=\"M9 9h3V5l7 7-7 7v-4H9V9z\"/>","next forward direction east turn corner"],"arrow-big-up":["<path d=\"M9 18v-6H5l7-7 7 7h-4v6H9z\"/>","shift keyboard button mac capitalize capitalise forward direction north"],"arrow-big-up-dash":["<path d=\"M9 19h6\"/><path d=\"M9 15v-3H5l7-7 7 7h-4v3H9z\"/>","caps lock capitals keyboard button mac forward direction north faster speed boost"],"arrow-down":["<path d=\"M12 5v14\"/><path d=\"m19 12-7 7-7-7\"/>","backwards reverse direction south"],"arrow-down-0-1":["<path d=\"m3 16 4 4 4-4\"/><path d=\"M7 20V4\"/><rect x=\"15\" y=\"4\" width=\"4\" height=\"6\" ry=\"2\"/><path d=\"M17 20v-6h-2\"/><path d=\"M15 20h4\"/>","filter sort ascending descending increasing decreasing rising falling numerical"],"arrow-down-1-0":["<path d=\"m3 16 4 4 4-4\"/><path d=\"M7 20V4\"/><path d=\"M17 10V4h-2\"/><path d=\"M15 10h4\"/><rect x=\"15\" y=\"14\" width=\"4\" height=\"6\" ry=\"2\"/>","filter sort ascending descending increasing decreasing rising falling numerical"],"arrow-down-a-z":["<path d=\"m3 16 4 4 4-4\"/><path d=\"M7 20V4\"/><path d=\"M20 8h-5\"/><path d=\"M15 10V6.5a2.5 2.5 0 0 1 5 0V10\"/><path d=\"M15 14h5l-5 6h5\"/>","filter sort ascending descending increasing decreasing rising falling alphabetical"],"arrow-down-from-line":["<path d=\"M19 3H5\"/><path d=\"M12 21V7\"/><path d=\"m6 15 6 6 6-6\"/>","backwards reverse direction south download expand fold vertical"],"arrow-down-left":["<path d=\"M17 7 7 17\"/><path d=\"M17 17H7V7\"/>","direction south-west diagonal"],"arrow-down-narrow-wide":["<path d=\"m3 16 4 4 4-4\"/><path d=\"M7 20V4\"/><path d=\"M11 4h4\"/><path d=\"M11 8h7\"/><path d=\"M11 12h10\"/>","filter sort ascending descending increasing decreasing rising falling"],"arrow-down-right":["<path d=\"m7 7 10 10\"/><path d=\"M17 7v10H7\"/>","direction south-east diagonal"],"arrow-down-to-dot":["<path d=\"M12 2v14\"/><path d=\"m19 9-7 7-7-7\"/><circle cx=\"12\" cy=\"21\" r=\"1\"/>","direction south waypoint location step into"],"arrow-down-to-line":["<path d=\"M12 17V3\"/><path d=\"m6 11 6 6 6-6\"/><path d=\"M19 21H5\"/>","behind direction south download save git version control pull collapse fold vertical"],"arrow-down-up":["<path d=\"m3 16 4 4 4-4\"/><path d=\"M7 20V4\"/><path d=\"m21 8-4-4-4 4\"/><path d=\"M17 4v16\"/>","bidirectional two-way 2-way swap switch network traffic flow mobile data internet sort reorder move"],"arrow-down-wide-narrow":["<path d=\"m3 16 4 4 4-4\"/><path d=\"M7 20V4\"/><path d=\"M11 4h10\"/><path d=\"M11 8h7\"/><path d=\"M11 12h4\"/>","filter sort ascending descending increasing decreasing rising falling"],"arrow-down-z-a":["<path d=\"m3 16 4 4 4-4\"/><path d=\"M7 4v16\"/><path d=\"M15 4h5l-5 6h5\"/><path d=\"M15 20v-3.5a2.5 2.5 0 0 1 5 0V20\"/><path d=\"M20 18h-5\"/>","filter sort ascending descending increasing decreasing rising falling alphabetical reverse"],"arrow-left":["<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>","previous back direction west <-"],"arrow-left-from-line":["<path d=\"m9 6-6 6 6 6\"/><path d=\"M3 12h14\"/><path d=\"M21 19V5\"/>","previous back direction west expand fold horizontal <-|"],"arrow-left-right":["<path d=\"M8 3 4 7l4 4\"/><path d=\"M4 7h16\"/><path d=\"m16 21 4-4-4-4\"/><path d=\"M20 17H4\"/>","bidirectional two-way 2-way swap switch transaction reorder move <- ->"],"arrow-left-to-line":["<path d=\"M3 19V5\"/><path d=\"m13 6-6 6 6 6\"/><path d=\"M7 12h14\"/>","previous back direction west collapse fold horizontal |<-"],"arrow-right":["<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>","forward next direction east ->"],"arrow-right-from-line":["<path d=\"M3 5v14\"/><path d=\"M21 12H7\"/><path d=\"m15 18 6-6-6-6\"/>","next forward direction east export expand fold horizontal |->"],"arrow-right-left":["<path d=\"m16 3 4 4-4 4\"/><path d=\"M20 7H4\"/><path d=\"m8 21-4-4 4-4\"/><path d=\"M4 17h16\"/>","bidirectional two-way 2-way swap switch transaction reorder move <- ->"],"arrow-right-to-line":["<path d=\"M17 12H3\"/><path d=\"m11 18 6-6-6-6\"/><path d=\"M21 5v14\"/>","next forward direction east tab keyboard mac indent collapse fold horizontal ->|"],"arrow-up":["<path d=\"m5 12 7-7 7 7\"/><path d=\"M12 19V5\"/>","forward direction north"],"arrow-up-0-1":["<path d=\"m3 8 4-4 4 4\"/><path d=\"M7 4v16\"/><rect x=\"15\" y=\"4\" width=\"4\" height=\"6\" ry=\"2\"/><path d=\"M17 20v-6h-2\"/><path d=\"M15 20h4\"/>","filter sort ascending descending increasing decreasing rising falling numerical"],"arrow-up-1-0":["<path d=\"m3 8 4-4 4 4\"/><path d=\"M7 4v16\"/><path d=\"M17 10V4h-2\"/><path d=\"M15 10h4\"/><rect x=\"15\" y=\"14\" width=\"4\" height=\"6\" ry=\"2\"/>","filter sort ascending descending increasing decreasing rising falling numerical"],"arrow-up-a-z":["<path d=\"m3 8 4-4 4 4\"/><path d=\"M7 4v16\"/><path d=\"M20 8h-5\"/><path d=\"M15 10V6.5a2.5 2.5 0 0 1 5 0V10\"/><path d=\"M15 14h5l-5 6h5\"/>","filter sort ascending descending increasing decreasing rising falling alphabetical"],"arrow-up-down":["<path d=\"m21 16-4 4-4-4\"/><path d=\"M17 20V4\"/><path d=\"m3 8 4-4 4 4\"/><path d=\"M7 4v16\"/>","bidirectional two-way 2-way swap switch network mobile data internet sort reorder move"],"arrow-up-from-dot":["<path d=\"m5 9 7-7 7 7\"/><path d=\"M12 16V2\"/><circle cx=\"12\" cy=\"21\" r=\"1\"/>","direction north step out"],"arrow-up-from-line":["<path d=\"m18 9-6-6-6 6\"/><path d=\"M12 3v14\"/><path d=\"M5 21h14\"/>","forward direction north upload git version control push expand fold vertical"],"arrow-up-left":["<path d=\"M7 17V7h10\"/><path d=\"M17 17 7 7\"/>","direction north-west diagonal"],"arrow-up-narrow-wide":["<path d=\"m3 8 4-4 4 4\"/><path d=\"M7 4v16\"/><path d=\"M11 12h4\"/><path d=\"M11 16h7\"/><path d=\"M11 20h10\"/>","filter sort ascending descending increasing decreasing rising falling"],"arrow-up-right":["<path d=\"M7 7h10v10\"/><path d=\"M7 17 17 7\"/>","direction north-east diagonal"],"arrow-up-to-line":["<path d=\"M5 3h14\"/><path d=\"m18 13-6-6-6 6\"/><path d=\"M12 7v14\"/>","forward direction north upload collapse fold vertical"],"arrow-up-wide-narrow":["<path d=\"m3 8 4-4 4 4\"/><path d=\"M7 4v16\"/><path d=\"M11 12h10\"/><path d=\"M11 16h7\"/><path d=\"M11 20h4\"/>","filter sort ascending descending increasing decreasing rising falling"],"arrow-up-z-a":["<path d=\"m3 8 4-4 4 4\"/><path d=\"M7 4v16\"/><path d=\"M15 4h5l-5 6h5\"/><path d=\"M15 20v-3.5a2.5 2.5 0 0 1 5 0V20\"/><path d=\"M20 18h-5\"/>","filter sort ascending descending increasing decreasing rising falling alphabetical reverse"],"arrows-up-from-line":["<path d=\"m4 6 3-3 3 3\"/><path d=\"M7 17V3\"/><path d=\"m14 6 3-3 3 3\"/><path d=\"M17 17V3\"/><path d=\"M4 21h16\"/>","direction orientation this way up vertical package box fragile postage shipping"],"asterisk":["<path d=\"M12 6v12\"/><path d=\"M17.196 9 6.804 15\"/><path d=\"m6.804 9 10.392 6\"/>","reference times multiply multiplication operator code glob pattern wildcard *"],"at-sign":["<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8\"/>","mention at email message @"],"atom":["<circle cx=\"12\" cy=\"12\" r=\"1\"/><path d=\"M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z\"/><path d=\"M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z\"/>","atomic nuclear physics particle element molecule electricity energy chemistry"],"audio-lines":["<path d=\"M2 10v3\"/><path d=\"M6 6v11\"/><path d=\"M10 3v18\"/><path d=\"M14 8v7\"/><path d=\"M18 5v13\"/><path d=\"M22 10v3\"/>","graphic equaliser sound noise listen hearing hertz frequency wavelength vibrate sine synthesizer synthesiser levels track music playback radio broadcast airwaves voice vocals singer song"],"audio-waveform":["<path d=\"M2 13a2 2 0 0 0 2-2V7a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0V4a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0v-4a2 2 0 0 1 2-2\"/>","sound noise listen hearing hertz frequency wavelength vibrate sine synthesizer synthesiser levels track music playback radio broadcast airwaves voice vocals singer song"],"award":["<path d=\"m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526\"/><circle cx=\"12\" cy=\"8\" r=\"6\"/>","achievement badge rosette prize winner"],"axe":["<path d=\"m14 12-8.5 8.5a2.12 2.12 0 1 1-3-3L11 9\"/><path d=\"M15 13 9 7l4-4 6 6h3a8 8 0 0 1-7 7z\"/>","hatchet weapon chop sharp equipment fireman firefighter brigade lumberjack woodcutter logger forestry"],"axis-3d":["<path d=\"M4 4v16h16\"/><path d=\"m4 20 7-7\"/>","gizmo coordinates"],"baby":["<path d=\"M9 12h.01\"/><path d=\"M15 12h.01\"/><path d=\"M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5\"/><path d=\"M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1\"/>","child childproof children"],"backpack":["<path d=\"M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z\"/><path d=\"M8 10h8\"/><path d=\"M8 18h8\"/><path d=\"M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6\"/><path d=\"M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2\"/>","bag hiking travel camping school childhood"],"badge":["<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/>","check verified unverified"],"badge-alert":["<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/><line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"12\"/><line x1=\"12\" x2=\"12.01\" y1=\"16\" y2=\"16\"/>","check verified unverified security safety issue"],"badge-cent":["<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/><path d=\"M12 7v10\"/><path d=\"M15.4 10a4 4 0 1 0 0 4\"/>","discount offer sale voucher tag monetization marketing finance financial exchange transaction payment cents dollar usd $ \u00a2"],"badge-check":["<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/><path d=\"m9 12 2 2 4-4\"/>","verified check"],"badge-dollar-sign":["<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/><path d=\"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8\"/><path d=\"M12 18V6\"/>","discount offer sale voucher tag monetization marketing finance financial exchange transaction payment usd $"],"badge-euro":["<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/><path d=\"M7 12h5\"/><path d=\"M15 9.4a4 4 0 1 0 0 5.2\"/>","discount offer sale voucher tag monetization marketing finance financial exchange transaction payment \u20ac"],"badge-help":["<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"/><line x1=\"12\" x2=\"12.01\" y1=\"17\" y2=\"17\"/>","verified unverified help"],"badge-indian-rupee":["<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/><path d=\"M8 8h8\"/><path d=\"M8 12h8\"/><path d=\"m13 17-5-1h1a4 4 0 0 0 0-8\"/>","discount offer sale voucher tag monetization marketing finance financial exchange transaction payment inr \u20b9"],"badge-info":["<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/><line x1=\"12\" x2=\"12\" y1=\"16\" y2=\"12\"/><line x1=\"12\" x2=\"12.01\" y1=\"8\" y2=\"8\"/>","verified unverified help"],"badge-japanese-yen":["<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/><path d=\"m9 8 3 3v7\"/><path d=\"m12 11 3-3\"/><path d=\"M9 12h6\"/><path d=\"M9 16h6\"/>","discount offer sale voucher tag monetization marketing finance financial exchange transaction payment jpy \u00a5"],"badge-minus":["<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/><line x1=\"8\" x2=\"16\" y1=\"12\" y2=\"12\"/>","verified unverified delete remove erase"],"badge-percent":["<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/><path d=\"m15 9-6 6\"/><path d=\"M9 9h.01\"/><path d=\"M15 15h.01\"/>","verified unverified sale discount offer marketing sticker price tag"],"badge-plus":["<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/><line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"16\"/><line x1=\"8\" x2=\"16\" y1=\"12\" y2=\"12\"/>","verified unverified add create new"],"badge-pound-sterling":["<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/><path d=\"M8 12h4\"/><path d=\"M10 16V9.5a2.5 2.5 0 0 1 5 0\"/><path d=\"M8 16h7\"/>","discount offer sale voucher tag monetization marketing finance financial exchange transaction payment british gbp \u00a3"],"badge-russian-ruble":["<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/><path d=\"M9 16h5\"/><path d=\"M9 12h5a2 2 0 1 0 0-4h-3v9\"/>","discount offer sale voucher tag monetization marketing finance financial exchange transaction payment rub \u20bd"],"badge-swiss-franc":["<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/><path d=\"M11 17V8h4\"/><path d=\"M11 12h3\"/><path d=\"M9 16h4\"/>","discount offer sale voucher tag monetization marketing finance financial exchange transaction payment chf \u20a3"],"badge-x":["<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"/><line x1=\"15\" x2=\"9\" y1=\"9\" y2=\"15\"/><line x1=\"9\" x2=\"15\" y1=\"9\" y2=\"15\"/>","verified unverified lost delete remove"],"baggage-claim":["<path d=\"M22 18H6a2 2 0 0 1-2-2V7a2 2 0 0 0-2-2\"/><path d=\"M17 14V4a2 2 0 0 0-2-2h-1a2 2 0 0 0-2 2v10\"/><rect width=\"13\" height=\"8\" x=\"8\" y=\"6\" rx=\"1\"/><circle cx=\"18\" cy=\"20\" r=\"2\"/><circle cx=\"9\" cy=\"20\" r=\"2\"/>","baggage luggage travel cart trolley suitcase"],"ban":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m4.9 4.9 14.2 14.2\"/>","cancel no stop forbidden prohibited error incorrect mistake wrong failure circle slash null void"],"banana":["<path d=\"M4 13c3.5-2 8-2 10 2a5.5 5.5 0 0 1 8 5\"/><path d=\"M5.15 17.89c5.52-1.52 8.65-6.89 7-12C11.55 4 11.5 2 13 2c3.22 0 5 5.5 5 8 0 6.5-4.2 12-10.49 12C5.11 22 2 22 2 20c0-1.5 1.14-1.55 3.15-2.11Z\"/>","fruit food"],"bandage":["<path d=\"M10 10.01h.01\"/><path d=\"M10 14.01h.01\"/><path d=\"M14 10.01h.01\"/><path d=\"M14 14.01h.01\"/><path d=\"M18 6v11.5\"/><path d=\"M6 6v12\"/><rect x=\"2\" y=\"6\" width=\"20\" height=\"12\" rx=\"2\"/>","plaster band-aid first aid medical health wound injury care treatment healing protection emergency aid safety"],"banknote":["<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"M6 12h.01M18 12h.01\"/>","currency money payment"],"barcode":["<path d=\"M3 5v14\"/><path d=\"M8 5v14\"/><path d=\"M12 5v14\"/><path d=\"M17 5v14\"/><path d=\"M21 5v14\"/>","scan checkout till cart transaction purchase buy product packaging retail consumer"],"baseline":["<path d=\"M4 20h16\"/><path d=\"m6 16 6-12 6 12\"/><path d=\"M8 12h8\"/>","text format color"],"bath":["<path d=\"M10 4 8 6\"/><path d=\"M17 19v2\"/><path d=\"M2 12h20\"/><path d=\"M7 19v2\"/><path d=\"M9 5 7.621 3.621A2.121 2.121 0 0 0 4 5v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5\"/>","amenities services bathroom shower"],"battery":["<rect width=\"16\" height=\"10\" x=\"2\" y=\"7\" rx=\"2\" ry=\"2\"/><line x1=\"22\" x2=\"22\" y1=\"11\" y2=\"13\"/>","power electricity energy accumulator charge"],"battery-charging":["<path d=\"M15 7h1a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2\"/><path d=\"M6 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h1\"/><path d=\"m11 7-3 5h4l-3 5\"/><line x1=\"22\" x2=\"22\" y1=\"11\" y2=\"13\"/>","power electricity energy accumulator charge"],"battery-full":["<rect width=\"16\" height=\"10\" x=\"2\" y=\"7\" rx=\"2\" ry=\"2\"/><line x1=\"22\" x2=\"22\" y1=\"11\" y2=\"13\"/><line x1=\"6\" x2=\"6\" y1=\"11\" y2=\"13\"/><line x1=\"10\" x2=\"10\" y1=\"11\" y2=\"13\"/><line x1=\"14\" x2=\"14\" y1=\"11\" y2=\"13\"/>","power electricity energy accumulator charge"],"battery-low":["<rect width=\"16\" height=\"10\" x=\"2\" y=\"7\" rx=\"2\" ry=\"2\"/><line x1=\"22\" x2=\"22\" y1=\"11\" y2=\"13\"/><line x1=\"6\" x2=\"6\" y1=\"11\" y2=\"13\"/>","power electricity energy accumulator charge"],"battery-medium":["<rect width=\"16\" height=\"10\" x=\"2\" y=\"7\" rx=\"2\" ry=\"2\"/><line x1=\"22\" x2=\"22\" y1=\"11\" y2=\"13\"/><line x1=\"6\" x2=\"6\" y1=\"11\" y2=\"13\"/><line x1=\"10\" x2=\"10\" y1=\"11\" y2=\"13\"/>","power electricity energy accumulator charge"],"battery-warning":["<path d=\"M10 17h.01\"/><path d=\"M10 7v6\"/><path d=\"M14 7h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2\"/><path d=\"M22 11v2\"/><path d=\"M6 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2\"/>","power electricity energy accumulator charge exclamation mark"],"beaker":["<path d=\"M4.5 3h15\"/><path d=\"M6 3v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V3\"/><path d=\"M6 14h12\"/>","cup lab chemistry experiment test"],"bean":["<path d=\"M10.165 6.598C9.954 7.478 9.64 8.36 9 9c-.64.64-1.521.954-2.402 1.165A6 6 0 0 0 8 22c7.732 0 14-6.268 14-14a6 6 0 0 0-11.835-1.402Z\"/><path d=\"M5.341 10.62a4 4 0 1 0 5.279-5.28\"/>","legume soy food seed"],"bean-off":["<path d=\"M9 9c-.64.64-1.521.954-2.402 1.165A6 6 0 0 0 8 22a13.96 13.96 0 0 0 9.9-4.1\"/><path d=\"M10.75 5.093A6 6 0 0 1 22 8c0 2.411-.61 4.68-1.683 6.66\"/><path d=\"M5.341 10.62a4 4 0 0 0 6.487 1.208M10.62 5.341a4.015 4.015 0 0 1 2.039 2.04\"/><line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\"/>","soy free legume soy food seed allergy intolerance diet"],"bed":["<path d=\"M2 4v16\"/><path d=\"M2 8h18a2 2 0 0 1 2 2v10\"/><path d=\"M2 17h20\"/><path d=\"M6 8v9\"/>","sleep hotel furniture"],"bed-double":["<path d=\"M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8\"/><path d=\"M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4\"/><path d=\"M12 4v6\"/><path d=\"M2 18h20\"/>","sleep hotel furniture"],"bed-single":["<path d=\"M3 20v-8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8\"/><path d=\"M5 10V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4\"/><path d=\"M3 18h18\"/>","sleep hotel furniture"],"beef":["<circle cx=\"12.5\" cy=\"8.5\" r=\"2.5\"/><path d=\"M12.5 2a6.5 6.5 0 0 0-6.22 4.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c4 0 8.4-1.8 11.4-4.3A6.5 6.5 0 0 0 12.5 2Z\"/><path d=\"m18.5 6 2.19 4.5a6.48 6.48 0 0 1 .31 2 6.49 6.49 0 0 1-2.6 5.2C15.4 20.2 11 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5\"/>","food dish restaurant course meal meat bbq steak"],"beer":["<path d=\"M17 11h1a3 3 0 0 1 0 6h-1\"/><path d=\"M9 12v6\"/><path d=\"M13 12v6\"/><path d=\"M14 7.5c-1 0-1.44.5-3 .5s-2-.5-3-.5-1.72.5-2.5.5a2.5 2.5 0 0 1 0-5c.78 0 1.57.5 2.5.5S9.44 2 11 2s2 1.5 3 1.5 1.72-.5 2.5-.5a2.5 2.5 0 0 1 0 5c-.78 0-1.5-.5-2.5-.5Z\"/><path d=\"M5 8v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8\"/>","alcohol bar beverage brewery drink"],"beer-off":["<path d=\"M13 13v5\"/><path d=\"M17 11.47V8\"/><path d=\"M17 11h1a3 3 0 0 1 2.745 4.211\"/><path d=\"m2 2 20 20\"/><path d=\"M5 8v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-3\"/><path d=\"M7.536 7.535C6.766 7.649 6.154 8 5.5 8a2.5 2.5 0 0 1-1.768-4.268\"/><path d=\"M8.727 3.204C9.306 2.767 9.885 2 11 2c1.56 0 2 1.5 3 1.5s1.72-.5 2.5-.5a1 1 0 1 1 0 5c-.78 0-1.5-.5-2.5-.5a3.149 3.149 0 0 0-.842.12\"/><path d=\"M9 14.6V18\"/>","alcohol bar beverage brewery drink"],"bell":["<path d=\"M10.268 21a2 2 0 0 0 3.464 0\"/><path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\"/>","alarm notification sound reminder"],"bell-dot":["<path d=\"M10.268 21a2 2 0 0 0 3.464 0\"/><path d=\"M13.916 2.314A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.74 7.327A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673 9 9 0 0 1-.585-.665\"/><circle cx=\"18\" cy=\"8\" r=\"3\"/>","alarm notification sound reminder unread"],"bell-electric":["<path d=\"M18.8 4A6.3 8.7 0 0 1 20 9\"/><path d=\"M9 9h.01\"/><circle cx=\"9\" cy=\"9\" r=\"7\"/><rect width=\"10\" height=\"6\" x=\"4\" y=\"16\" rx=\"2\"/><path d=\"M14 19c3 0 4.6-1.6 4.6-1.6\"/><circle cx=\"20\" cy=\"16\" r=\"2\"/>","fire alarm flames smoke firefighter fireman department brigade station emergency alert safety school bell period break recess doorbell entrance entry ring reception"],"bell-minus":["<path d=\"M10.268 21a2 2 0 0 0 3.464 0\"/><path d=\"M15 8h6\"/><path d=\"M16.243 3.757A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673A9.4 9.4 0 0 1 18.667 12\"/>","alarm notification silent reminder delete remove erase"],"bell-off":["<path d=\"M10.268 21a2 2 0 0 0 3.464 0\"/><path d=\"M17 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 .258-1.742\"/><path d=\"m2 2 20 20\"/><path d=\"M8.668 3.01A6 6 0 0 1 18 8c0 2.687.77 4.653 1.707 6.05\"/>","alarm notification silent reminder"],"bell-plus":["<path d=\"M10.268 21a2 2 0 0 0 3.464 0\"/><path d=\"M15 8h6\"/><path d=\"M18 5v6\"/><path d=\"M20.002 14.464a9 9 0 0 0 .738.863A1 1 0 0 1 20 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 8.75-5.332\"/>","notification silent reminder add create new"],"bell-ring":["<path d=\"M10.268 21a2 2 0 0 0 3.464 0\"/><path d=\"M22 8c0-2.3-.8-4.3-2-6\"/><path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\"/><path d=\"M4 2C2.8 3.7 2 5.7 2 8\"/>","alarm notification sound reminder"],"between-horizontal-end":["<rect width=\"13\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/><path d=\"m22 15-3-3 3-3\"/><rect width=\"13\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/>","insert add left slot squeeze space vertical grid table rows cells excel spreadsheet accountancy data enter entry entries blocks rectangles chevron"],"between-horizontal-start":["<rect width=\"13\" height=\"7\" x=\"8\" y=\"3\" rx=\"1\"/><path d=\"m2 9 3 3-3 3\"/><rect width=\"13\" height=\"7\" x=\"8\" y=\"14\" rx=\"1\"/>","insert add right slot squeeze space vertical grid table rows cells excel spreadsheet accountancy data enter entry entries blocks rectangles chevron"],"between-vertical-end":["<rect width=\"7\" height=\"13\" x=\"3\" y=\"3\" rx=\"1\"/><path d=\"m9 22 3-3 3 3\"/><rect width=\"7\" height=\"13\" x=\"14\" y=\"3\" rx=\"1\"/>","insert add top slot squeeze space vertical grid table columns cells data enter entry entries blocks rectangles chevron"],"between-vertical-start":["<rect width=\"7\" height=\"13\" x=\"3\" y=\"8\" rx=\"1\"/><path d=\"m15 2-3 3-3-3\"/><rect width=\"7\" height=\"13\" x=\"14\" y=\"8\" rx=\"1\"/>","insert add bottom slot squeeze space vertical grid table columns cells data enter entry entries blocks rectangles chevron"],"biceps-flexed":["<path d=\"M12.409 13.017A5 5 0 0 1 22 15c0 3.866-4 7-9 7-4.077 0-8.153-.82-10.371-2.462-.426-.316-.631-.832-.62-1.362C2.118 12.723 2.627 2 10 2a3 3 0 0 1 3 3 2 2 0 0 1-2 2c-1.105 0-1.64-.444-2-1\"/><path d=\"M15 14a5 5 0 0 0-7.584 2\"/><path d=\"M9.964 6.825C8.019 7.977 9.5 13 8 15\"/>","arm muscle strong working out athletic toned muscular forelimb curled"],"bike":["<circle cx=\"18.5\" cy=\"17.5\" r=\"3.5\"/><circle cx=\"5.5\" cy=\"17.5\" r=\"3.5\"/><circle cx=\"15\" cy=\"5\" r=\"1\"/><path d=\"M12 17.5V14l-3-3 4-3 2 3h2\"/>","bicycle transport trip"],"binary":["<rect x=\"14\" y=\"14\" width=\"4\" height=\"6\" rx=\"2\"/><rect x=\"6\" y=\"4\" width=\"4\" height=\"6\" rx=\"2\"/><path d=\"M6 20h4\"/><path d=\"M14 10h4\"/><path d=\"M6 14h2v6\"/><path d=\"M14 4h2v6\"/>","code digits computer zero one boolean"],"binoculars":["<path d=\"M10 10h4\"/><path d=\"M19 7V4a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3\"/><path d=\"M20 21a2 2 0 0 0 2-2v-3.851c0-1.39-2-2.962-2-4.829V8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v11a2 2 0 0 0 2 2z\"/><path d=\"M 22 16 L 2 16\"/><path d=\"M4 21a2 2 0 0 1-2-2v-3.851c0-1.39 2-2.962 2-4.829V8a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2z\"/><path d=\"M9 7V4a1 1 0 0 0-1-1H6a1 1 0 0 0-1 1v3\"/>","field glasses lorgnette pince-nez observation sightseeing nature wildlife birdwatching scouting surveillance search discovery monitoring lookout viewpoint travel tourism research"],"biohazard":["<circle cx=\"12\" cy=\"11.9\" r=\"2\"/><path d=\"M6.7 3.4c-.9 2.5 0 5.2 2.2 6.7C6.5 9 3.7 9.6 2 11.6\"/><path d=\"m8.9 10.1 1.4.8\"/><path d=\"M17.3 3.4c.9 2.5 0 5.2-2.2 6.7 2.4-1.2 5.2-.6 6.9 1.5\"/><path d=\"m15.1 10.1-1.4.8\"/><path d=\"M16.7 20.8c-2.6-.4-4.6-2.6-4.7-5.3-.2 2.6-2.1 4.8-4.7 5.2\"/><path d=\"M12 13.9v1.6\"/><path d=\"M13.5 5.4c-1-.2-2-.2-3 0\"/><path d=\"M17 16.4c.7-.7 1.2-1.6 1.5-2.5\"/><path d=\"M5.5 13.9c.3.9.8 1.8 1.5 2.5\"/>","fallout waste biology chemistry chemical element"],"bird":["<path d=\"M16 7h.01\"/><path d=\"M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20\"/><path d=\"m20 7 2 .5-2 .5\"/><path d=\"M10 18v3\"/><path d=\"M14 17.75V21\"/><path d=\"M7 18a6 6 0 0 0 3.84-10.61\"/>","peace freedom wing avian tweet"],"bitcoin":["<path d=\"M11.767 19.089c4.924.868 6.14-6.025 1.216-6.894m-1.216 6.894L5.86 18.047m5.908 1.042-.347 1.97m1.563-8.864c4.924.869 6.14-6.025 1.215-6.893m-1.215 6.893-3.94-.694m5.155-6.2L8.29 4.26m5.908 1.042.348-1.97M7.48 20.364l3.126-17.727\"/>","currency money payment"],"blend":["<circle cx=\"9\" cy=\"9\" r=\"7\"/><circle cx=\"15\" cy=\"15\" r=\"7\"/>","mode overlay multiply screen opacity transparency alpha filters lenses mixed shades tints hues saturation brightness overlap colors colours"],"blinds":["<path d=\"M3 3h18\"/><path d=\"M20 7H8\"/><path d=\"M20 11H8\"/><path d=\"M10 19h10\"/><path d=\"M8 15h12\"/><path d=\"M4 3v14\"/><circle cx=\"4\" cy=\"19\" r=\"2\"/>","shades screen curtain shutter roller blind window lighting household home"],"blocks":["<rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"/><path d=\"M10 21V8a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H3\"/>","addon plugin integration extension package build stack toys kids children learning"],"bluetooth":["<path d=\"m7 7 10 10-5 5V2l5 5L7 17\"/>","wireless"],"bluetooth-connected":["<path d=\"m7 7 10 10-5 5V2l5 5L7 17\"/><line x1=\"18\" x2=\"21\" y1=\"12\" y2=\"12\"/><line x1=\"3\" x2=\"6\" y1=\"12\" y2=\"12\"/>","paired"],"bluetooth-off":["<path d=\"m17 17-5 5V12l-5 5\"/><path d=\"m2 2 20 20\"/><path d=\"M14.5 9.5 17 7l-5-5v4.5\"/>","lost"],"bluetooth-searching":["<path d=\"m7 7 10 10-5 5V2l5 5L7 17\"/><path d=\"M20.83 14.83a4 4 0 0 0 0-5.66\"/><path d=\"M18 12h.01\"/>","pairing"],"bold":["<path d=\"M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8\"/>","text strong format"],"bolt":["<path d=\"M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/>","nut screw settings preferences configuration controls edit diy fixed build contruction parts"],"bomb":["<circle cx=\"11\" cy=\"13\" r=\"9\"/><path d=\"M14.35 4.65 16.3 2.7a2.41 2.41 0 0 1 3.4 0l1.6 1.6a2.4 2.4 0 0 1 0 3.4l-1.95 1.95\"/><path d=\"m22 2-1.5 1.5\"/>","fatal error crash blockbuster mine explosion explode explosive"],"bone":["<path d=\"M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.5 2.5 0 1 0-5 0c0 .81.7 1.8 0 2.5l-7 7c-.7.7-1.69 0-2.5 0a2.5 2.5 0 0 0 0 5c.28 0 .5.22.5.5a2.5 2.5 0 1 0 5 0c0-.81-.7-1.8 0-2.5Z\"/>","health skeleton skull death pets dog"],"book":["<path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/>","reading paperback booklet magazine leaflet pamphlet tome library writing written writer author story script fiction novel information knowledge education high school university college academy student"],"book-a":["<path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/><path d=\"m8 13 4-7 4 7\"/><path d=\"M9.1 11h5.7\"/>","dictionary define definition thesaurus encyclopedia encyclopaedia reading booklet magazine leaflet pamphlet tome library writing written writer author story script fiction novel information knowledge education"],"book-audio":["<path d=\"M12 6v7\"/><path d=\"M16 8v3\"/><path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/><path d=\"M8 8v3\"/>","audiobook reading listening sound story fiction novel information knowledge education student study learning research"],"book-check":["<path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/><path d=\"m9 9.5 2 2 4-4\"/>","read booklet magazine leaflet pamphlet library written authored published informed knowledgeable educated schooled homework examined tested marked passed graduated studied learned lesson researched documented"],"book-copy":["<path d=\"M2 16V4a2 2 0 0 1 2-2h11\"/><path d=\"M22 18H11a2 2 0 1 0 0 4h10.5a.5.5 0 0 0 .5-.5v-15a.5.5 0 0 0-.5-.5H11a2 2 0 0 0-2 2v12\"/><path d=\"M5 14H4a2 2 0 1 0 0 4h1\"/>","code coding version control git repository clone fork duplicate multiple books library copies copied plagiarism plagiarised plagiarized reading list information informed knowledge knowledgeable knowledgable education high school"],"book-dashed":["<path d=\"M12 17h1.5\"/><path d=\"M12 22h1.5\"/><path d=\"M12 2h1.5\"/><path d=\"M17.5 22H19a1 1 0 0 0 1-1\"/><path d=\"M17.5 2H19a1 1 0 0 1 1 1v1.5\"/><path d=\"M20 14v3h-2.5\"/><path d=\"M20 8.5V10\"/><path d=\"M4 10V8.5\"/><path d=\"M4 19.5V14\"/><path d=\"M4 4.5A2.5 2.5 0 0 1 6.5 2H8\"/><path d=\"M8 22H6.5a1 1 0 0 1 0-5H8\"/>","code coding version control git repository template draft script screenplay writing writer author unwritten unpublished untold"],"book-down":["<path d=\"M12 13V7\"/><path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/><path d=\"m9 10 3 3 3-3\"/>","code coding version control git repository pull"],"book-headphones":["<path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/><path d=\"M8 12v-2a4 4 0 0 1 8 0v2\"/><circle cx=\"15\" cy=\"12\" r=\"1\"/><circle cx=\"9\" cy=\"12\" r=\"1\"/>","audiobook reading listening sound story fiction novel information knowledge education student study learning research"],"book-heart":["<path d=\"M16 8.2A2.22 2.22 0 0 0 13.8 6c-.8 0-1.4.3-1.8.9-.4-.6-1-.9-1.8-.9A2.22 2.22 0 0 0 8 8.2c0 .6.3 1.2.7 1.6A226.652 226.652 0 0 0 12 13a404 404 0 0 0 3.3-3.1 2.413 2.413 0 0 0 .7-1.7\"/><path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/>","diary romance novel journal entry entries personal private secret crush like love emotion feminine girls teens teenager therapy theraputic therapist planner organizer organiser notes"],"book-image":["<path d=\"m20 13.7-2.1-2.1a2 2 0 0 0-2.8 0L9.7 17\"/><path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/><circle cx=\"10\" cy=\"8\" r=\"2\"/>","images pictures photos album collection event magazine catalog catalogue brochure browse gallery"],"book-key":["<path d=\"m19 3 1 1\"/><path d=\"m20 2-4.5 4.5\"/><path d=\"M20 8v13a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/><path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H14\"/><circle cx=\"14\" cy=\"8\" r=\"2\"/>","code coding version control git repository private public secret unlocked hidden revealed knowledge learning"],"book-lock":["<path d=\"M18 6V4a2 2 0 1 0-4 0v2\"/><path d=\"M20 15v6a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/><path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H10\"/><rect x=\"12\" y=\"6\" width=\"8\" height=\"5\" rx=\"1\"/>","code coding version control git repository private secret hidden knowledge"],"book-marked":["<path d=\"M10 2v8l3-3 3 3V2\"/><path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/>","dictionary reading booklet magazine leaflet pamphlet tome library writing written writer author story script fiction novel information knowledge education high school university college academy student"],"book-minus":["<path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/><path d=\"M9 10h6\"/>","code coding version control git repository remove delete censor cancel forbid prohibit ban uneducated re-educate unlearn downgrade"],"book-open":["<path d=\"M12 7v14\"/><path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\"/>","reading pages booklet magazine leaflet pamphlet library writing written writer author story script screenplay fiction novel information knowledge education high school university college academy student"],"book-open-check":["<path d=\"M12 21V7\"/><path d=\"m16 12 2 2 4-4\"/><path d=\"M22 6V4a1 1 0 0 0-1-1h-5a4 4 0 0 0-4 4 4 4 0 0 0-4-4H3a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h6a3 3 0 0 1 3 3 3 3 0 0 1 3-3h6a1 1 0 0 0 1-1v-1.3\"/>","read pages booklet magazine leaflet pamphlet library written authored published informed knowledgeable educated schooled homework examined tested marked passed graduated studied learned lesson researched"],"book-open-text":["<path d=\"M12 7v14\"/><path d=\"M16 12h2\"/><path d=\"M16 8h2\"/><path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\"/><path d=\"M6 12h2\"/><path d=\"M6 8h2\"/>","reading pages booklet magazine leaflet pamphlet library writing written writer author story script fiction novel information knowledge education high school university college academy student study"],"book-plus":["<path d=\"M12 7v6\"/><path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/><path d=\"M9 10h6\"/>","code coding version control git repository remove delete read write author publish inform graduate re-educate study learn research knowledge improve upgrade level up"],"book-text":["<path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/><path d=\"M8 11h8\"/><path d=\"M8 7h6\"/>","reading booklet magazine leaflet pamphlet tome library writing written writer author story script fiction novel information knowledge education high school university college academy student study"],"book-type":["<path d=\"M10 13h4\"/><path d=\"M12 6v7\"/><path d=\"M16 8V6H8v2\"/><path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/>","thesaurus synonym reading booklet magazine leaflet pamphlet tome library writing written writer author story script fiction novel information knowledge education high school university college academy"],"book-up":["<path d=\"M12 13V7\"/><path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/><path d=\"m9 10 3-3 3 3\"/>","code coding version control git repository push"],"book-up-2":["<path d=\"M12 13V7\"/><path d=\"M18 2h1a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/><path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2\"/><path d=\"m9 10 3-3 3 3\"/><path d=\"m9 5 3-3 3 3\"/>","code coding version control git repository push force"],"book-user":["<path d=\"M15 13a3 3 0 1 0-6 0\"/><path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/><circle cx=\"12\" cy=\"8\" r=\"2\"/>","person people family friends acquaintances contacts details addresses phone numbers directory listing networking"],"book-x":["<path d=\"m14.5 7-5 5\"/><path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/><path d=\"m9.5 7 5 5\"/>","code coding version control git repository remove delete reading misinformation disinformation misinformed charlatan sophistry false lies untruth propaganda censored cancelled forbidden prohibited banned uneducated re-education"],"bookmark":["<path d=\"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z\"/>","read clip marker tag"],"bookmark-check":["<path d=\"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z\"/><path d=\"m9 10 2 2 4-4\"/>","read finished complete clip marker tag task todo"],"bookmark-minus":["<path d=\"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z\"/><line x1=\"15\" x2=\"9\" y1=\"10\" y2=\"10\"/>","delete remove"],"bookmark-plus":["<path d=\"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z\"/><line x1=\"12\" x2=\"12\" y1=\"7\" y2=\"13\"/><line x1=\"15\" x2=\"9\" y1=\"10\" y2=\"10\"/>","add"],"bookmark-x":["<path d=\"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z\"/><path d=\"m14.5 7.5-5 5\"/><path d=\"m9.5 7.5 5 5\"/>","read clip marker tag cancel close delete remove clear"],"boom-box":["<path d=\"M4 9V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4\"/><path d=\"M8 8v1\"/><path d=\"M12 8v1\"/><path d=\"M16 8v1\"/><rect width=\"20\" height=\"12\" x=\"2\" y=\"9\" rx=\"2\"/><circle cx=\"8\" cy=\"15\" r=\"2\"/><circle cx=\"16\" cy=\"15\" r=\"2\"/>","radio speakers audio music sound broadcast live frequency"],"bot":["<path d=\"M12 8V4H8\"/><rect width=\"16\" height=\"12\" x=\"4\" y=\"8\" rx=\"2\"/><path d=\"M2 14h2\"/><path d=\"M20 14h2\"/><path d=\"M15 13v2\"/><path d=\"M9 13v2\"/>","robot ai chat assistant"],"bot-message-square":["<path d=\"M12 6V2H8\"/><path d=\"m8 18-4 4V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2Z\"/><path d=\"M2 12h2\"/><path d=\"M9 11v2\"/><path d=\"M15 11v2\"/><path d=\"M20 12h2\"/>","robot ai chat assistant"],"bot-off":["<path d=\"M13.67 8H18a2 2 0 0 1 2 2v4.33\"/><path d=\"M2 14h2\"/><path d=\"M20 14h2\"/><path d=\"M22 22 2 2\"/><path d=\"M8 8H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 1.414-.586\"/><path d=\"M9 13v2\"/><path d=\"M9.67 4H12v2.33\"/>","robot ai chat assistant"],"box":["<path d=\"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z\"/><path d=\"m3.3 7 8.7 5 8.7-5\"/><path d=\"M12 22V12\"/>","cube package container storage geometry 3d isometric"],"boxes":["<path d=\"M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z\"/><path d=\"m7 16.5-4.74-2.85\"/><path d=\"m7 16.5 5-3\"/><path d=\"M7 16.5v5.17\"/><path d=\"M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z\"/><path d=\"m17 16.5-5-3\"/><path d=\"m17 16.5 4.74-2.85\"/><path d=\"M17 16.5v5.17\"/><path d=\"M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z\"/><path d=\"M12 8 7.26 5.15\"/><path d=\"m12 8 4.74-2.85\"/><path d=\"M12 13.5V8\"/>","cubes packages parts group units collection cluster geometry"],"braces":["<path d=\"M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1\"/><path d=\"M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1\"/>","json code token curly brackets data { }"],"brackets":["<path d=\"M16 3h3v18h-3\"/><path d=\"M8 21H5V3h3\"/>","code token array list square [ ]"],"brain":["<path d=\"M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z\"/><path d=\"M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z\"/><path d=\"M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4\"/><path d=\"M17.599 6.5a3 3 0 0 0 .399-1.375\"/><path d=\"M6.003 5.125A3 3 0 0 0 6.401 6.5\"/><path d=\"M3.477 10.896a4 4 0 0 1 .585-.396\"/><path d=\"M19.938 10.5a4 4 0 0 1 .585.396\"/><path d=\"M6 18a4 4 0 0 1-1.967-.516\"/><path d=\"M19.967 17.484A4 4 0 0 1 18 18\"/>","medical mind intellect cerebral consciousness genius artificial intelligence ai"],"brain-circuit":["<path d=\"M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z\"/><path d=\"M9 13a4.5 4.5 0 0 0 3-4\"/><path d=\"M6.003 5.125A3 3 0 0 0 6.401 6.5\"/><path d=\"M3.477 10.896a4 4 0 0 1 .585-.396\"/><path d=\"M6 18a4 4 0 0 1-1.967-.516\"/><path d=\"M12 13h4\"/><path d=\"M12 18h6a2 2 0 0 1 2 2v1\"/><path d=\"M12 8h8\"/><path d=\"M16 8V5a2 2 0 0 1 2-2\"/><circle cx=\"16\" cy=\"13\" r=\".5\"/><circle cx=\"18\" cy=\"3\" r=\".5\"/><circle cx=\"20\" cy=\"21\" r=\".5\"/><circle cx=\"20\" cy=\"8\" r=\".5\"/>","mind intellect artificial intelligence ai deep learning machine learning computing"],"brain-cog":["<path d=\"M12 5a3 3 0 1 0-5.997.142 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588 4 4 0 0 0 7.636 2.106 3.2 3.2 0 0 0 .164-.546c.028-.13.306-.13.335 0a3.2 3.2 0 0 0 .163.546 4 4 0 0 0 7.636-2.106 4 4 0 0 0 .556-6.588 4 4 0 0 0-2.526-5.77A3 3 0 1 0 12 5\"/><path d=\"M17.599 6.5a3 3 0 0 0 .399-1.375\"/><path d=\"M6.003 5.125A3 3 0 0 0 6.401 6.5\"/><path d=\"M3.477 10.896a4 4 0 0 1 .585-.396\"/><path d=\"M19.938 10.5a4 4 0 0 1 .585.396\"/><path d=\"M6 18a4 4 0 0 1-1.967-.516\"/><path d=\"M19.967 17.484A4 4 0 0 1 18 18\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"m15.7 10.4-.9.4\"/><path d=\"m9.2 13.2-.9.4\"/><path d=\"m13.6 15.7-.4-.9\"/><path d=\"m10.8 9.2-.4-.9\"/><path d=\"m15.7 13.5-.9-.4\"/><path d=\"m9.2 10.9-.9-.4\"/><path d=\"m10.5 15.7.4-.9\"/><path d=\"m13.1 9.2.4-.9\"/>","mind intellect artificial intelligence ai deep learning machine learning computing"],"brick-wall":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M12 9v6\"/><path d=\"M16 15v6\"/><path d=\"M16 3v6\"/><path d=\"M3 15h18\"/><path d=\"M3 9h18\"/><path d=\"M8 15v6\"/><path d=\"M8 3v6\"/>","bricks mortar cement materials construction builder labourer quantity surveyor blocks stone"],"briefcase":["<path d=\"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16\"/><rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\"/>","work bag baggage folder"],"briefcase-business":["<path d=\"M12 12h.01\"/><path d=\"M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2\"/><path d=\"M22 13a18.15 18.15 0 0 1-20 0\"/><rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\"/>","work bag baggage folder portfolio"],"briefcase-conveyor-belt":["<path d=\"M10 20v2\"/><path d=\"M14 20v2\"/><path d=\"M18 20v2\"/><path d=\"M21 20H3\"/><path d=\"M6 20v2\"/><path d=\"M8 16V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v12\"/><rect x=\"4\" y=\"6\" width=\"16\" height=\"10\" rx=\"2\"/>","baggage luggage travel suitcase conveyor carousel"],"briefcase-medical":["<path d=\"M12 11v4\"/><path d=\"M14 13h-4\"/><path d=\"M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2\"/><path d=\"M18 6v14\"/><path d=\"M6 6v14\"/><rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\"/>","doctor medicine first aid"],"bring-to-front":["<rect x=\"8\" y=\"8\" width=\"8\" height=\"8\" rx=\"2\"/><path d=\"M4 10a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2\"/><path d=\"M14 20a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2\"/>","bring send move over forward front overlap layer order"],"brush":["<path d=\"m9.06 11.9 8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08\"/><path d=\"M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z\"/>","draw paint color artist"],"bug":["<path d=\"m8 2 1.88 1.88\"/><path d=\"M14.12 3.88 16 2\"/><path d=\"M9 7.13v-1a3.003 3.003 0 1 1 6 0v1\"/><path d=\"M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6\"/><path d=\"M12 20v-9\"/><path d=\"M6.53 9C4.6 8.8 3 7.1 3 5\"/><path d=\"M6 13H2\"/><path d=\"M3 21c0-2.1 1.7-3.9 3.8-4\"/><path d=\"M20.97 5c0 2.1-1.6 3.8-3.5 4\"/><path d=\"M22 13h-4\"/><path d=\"M17.2 17c2.1.1 3.8 1.9 3.8 4\"/>","issue report debug code insect"],"bug-off":["<path d=\"M15 7.13V6a3 3 0 0 0-5.14-2.1L8 2\"/><path d=\"M14.12 3.88 16 2\"/><path d=\"M22 13h-4v-2a4 4 0 0 0-4-4h-1.3\"/><path d=\"M20.97 5c0 2.1-1.6 3.8-3.5 4\"/><path d=\"m2 2 20 20\"/><path d=\"M7.7 7.7A4 4 0 0 0 6 11v3a6 6 0 0 0 11.13 3.13\"/><path d=\"M12 20v-8\"/><path d=\"M6 13H2\"/><path d=\"M3 21c0-2.1 1.7-3.9 3.8-4\"/>","debug code insect kill exterminate pest control"],"bug-play":["<path d=\"M12.765 21.522a.5.5 0 0 1-.765-.424v-8.196a.5.5 0 0 1 .765-.424l5.878 3.674a1 1 0 0 1 0 1.696z\"/><path d=\"M14.12 3.88 16 2\"/><path d=\"M18 11a4 4 0 0 0-4-4h-4a4 4 0 0 0-4 4v3a6.1 6.1 0 0 0 2 4.5\"/><path d=\"M20.97 5c0 2.1-1.6 3.8-3.5 4\"/><path d=\"M3 21c0-2.1 1.7-3.9 3.8-4\"/><path d=\"M6 13H2\"/><path d=\"M6.53 9C4.6 8.8 3 7.1 3 5\"/><path d=\"m8 2 1.88 1.88\"/><path d=\"M9 7.13v-1a3.003 3.003 0 1 1 6 0v1\"/>","debug code insect"],"building":["<rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\" ry=\"2\"/><path d=\"M9 22v-4h6v4\"/><path d=\"M8 6h.01\"/><path d=\"M16 6h.01\"/><path d=\"M12 6h.01\"/><path d=\"M12 10h.01\"/><path d=\"M12 14h.01\"/><path d=\"M16 10h.01\"/><path d=\"M16 14h.01\"/><path d=\"M8 10h.01\"/><path d=\"M8 14h.01\"/>","organisation organization"],"building-2":["<path d=\"M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z\"/><path d=\"M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2\"/><path d=\"M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2\"/><path d=\"M10 6h4\"/><path d=\"M10 10h4\"/><path d=\"M10 14h4\"/><path d=\"M10 18h4\"/>","business company enterprise skyscraper organisation organization"],"bus":["<path d=\"M8 6v6\"/><path d=\"M15 6v6\"/><path d=\"M2 12h19.6\"/><path d=\"M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3\"/><circle cx=\"7\" cy=\"18\" r=\"2\"/><path d=\"M9 18h5\"/><circle cx=\"16\" cy=\"18\" r=\"2\"/>","bus vehicle transport trip"],"bus-front":["<path d=\"M4 6 2 7\"/><path d=\"M10 6h4\"/><path d=\"m22 7-2-1\"/><rect width=\"16\" height=\"16\" x=\"4\" y=\"3\" rx=\"2\"/><path d=\"M4 11h16\"/><path d=\"M8 15h.01\"/><path d=\"M16 15h.01\"/><path d=\"M6 19v2\"/><path d=\"M18 21v-2\"/>","coach vehicle trip road"],"cable":["<path d=\"M17 21v-2a1 1 0 0 1-1-1v-1a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1\"/><path d=\"M19 15V6.5a1 1 0 0 0-7 0v11a1 1 0 0 1-7 0V9\"/><path d=\"M21 21v-2h-4\"/><path d=\"M3 5h4V3\"/><path d=\"M7 5a1 1 0 0 1 1 1v1a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1V3\"/>","cord wire connector connection link signal console computer equipment electricity energy electronics recharging charger power supply disconnected unplugged plugs interface input output audio video av"],"cable-car":["<path d=\"M10 3h.01\"/><path d=\"M14 2h.01\"/><path d=\"m2 9 20-5\"/><path d=\"M12 12V6.5\"/><rect width=\"16\" height=\"10\" x=\"4\" y=\"12\" rx=\"3\"/><path d=\"M9 12v5\"/><path d=\"M15 12v5\"/><path d=\"M4 17h16\"/>","ski lift winter holiday alpine resort mountains"],"cake":["<path d=\"M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8\"/><path d=\"M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1\"/><path d=\"M2 21h20\"/><path d=\"M7 8v3\"/><path d=\"M12 8v3\"/><path d=\"M17 8v3\"/><path d=\"M7 4h.01\"/><path d=\"M12 4h.01\"/><path d=\"M17 4h.01\"/>","birthday birthdate celebration party surprise gateaux dessert fondant icing sugar sweet baking"],"cake-slice":["<circle cx=\"9\" cy=\"7\" r=\"2\"/><path d=\"M7.2 7.9 3 11v9c0 .6.4 1 1 1h16c.6 0 1-.4 1-1v-9c0-2-3-6-7-8l-3.6 2.6\"/><path d=\"M16 13H3\"/><path d=\"M16 17H3\"/>","birthday birthdate celebration party surprise gateaux dessert candles wish fondant icing sugar sweet baking"],"calculator":["<rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\"/><line x1=\"8\" x2=\"16\" y1=\"6\" y2=\"6\"/><line x1=\"16\" x2=\"16\" y1=\"14\" y2=\"18\"/><path d=\"M16 10h.01\"/><path d=\"M12 10h.01\"/><path d=\"M8 10h.01\"/><path d=\"M12 14h.01\"/><path d=\"M8 14h.01\"/><path d=\"M12 18h.01\"/><path d=\"M8 18h.01\"/>","count calculating machine"],"calendar":["<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/>","date month year event birthday birthdate"],"calendar-1":["<path d=\"M11 14h1v4\"/><path d=\"M16 2v4\"/><path d=\"M3 10h18\"/><path d=\"M8 2v4\"/><rect x=\"3\" y=\"4\" width=\"18\" height=\"18\" rx=\"2\"/>","date month year event single singular once 1 first"],"calendar-arrow-down":["<path d=\"m14 18 4 4 4-4\"/><path d=\"M16 2v4\"/><path d=\"M18 14v8\"/><path d=\"M21 11.354V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7.343\"/><path d=\"M3 10h18\"/><path d=\"M8 2v4\"/>","date month year event sort order ascending descending increasing decreasing rising falling"],"calendar-arrow-up":["<path d=\"m14 18 4-4 4 4\"/><path d=\"M16 2v4\"/><path d=\"M18 22v-8\"/><path d=\"M21 11.343V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h9\"/><path d=\"M3 10h18\"/><path d=\"M8 2v4\"/>","date month year event sort order ascending descending increasing decreasing rising falling"],"calendar-check":["<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/><path d=\"m9 16 2 2 4-4\"/>","date day month year event confirm subscribe schedule done todo tick complete task"],"calendar-check-2":["<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><path d=\"M21 14V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8\"/><path d=\"M3 10h18\"/><path d=\"m16 20 2 2 4-4\"/>","date day month year event confirm subscribe schedule done todo tick complete task"],"calendar-clock":["<path d=\"M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5\"/><path d=\"M16 2v4\"/><path d=\"M8 2v4\"/><path d=\"M3 10h5\"/><path d=\"M17.5 17.5 16 16.3V14\"/><circle cx=\"16\" cy=\"16\" r=\"6\"/>","date day month year event clock hour"],"calendar-cog":["<path d=\"m15.2 16.9-.9-.4\"/><path d=\"m15.2 19.1-.9.4\"/><path d=\"M16 2v4\"/><path d=\"m16.9 15.2-.4-.9\"/><path d=\"m16.9 20.8-.4.9\"/><path d=\"m19.5 14.3-.4.9\"/><path d=\"m19.5 21.7-.4-.9\"/><path d=\"M21 10.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6\"/><path d=\"m21.7 16.5-.9.4\"/><path d=\"m21.7 19.5-.9-.4\"/><path d=\"M3 10h18\"/><path d=\"M8 2v4\"/><circle cx=\"18\" cy=\"18\" r=\"3\"/>","date day month year events settings gear cog"],"calendar-days":["<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/><path d=\"M8 14h.01\"/><path d=\"M12 14h.01\"/><path d=\"M16 14h.01\"/><path d=\"M8 18h.01\"/><path d=\"M12 18h.01\"/><path d=\"M16 18h.01\"/>","date month year event"],"calendar-fold":["<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><path d=\"M21 17V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11Z\"/><path d=\"M3 10h18\"/><path d=\"M15 22v-4a2 2 0 0 1 2-2h4\"/>","date month year event birthday birthdate ics"],"calendar-heart":["<path d=\"M3 10h18V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7\"/><path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><path d=\"M21.29 14.7a2.43 2.43 0 0 0-2.65-.52c-.3.12-.57.3-.8.53l-.34.34-.35-.34a2.43 2.43 0 0 0-2.65-.53c-.3.12-.56.3-.79.53-.95.94-1 2.53.2 3.74L17.5 22l3.6-3.55c1.2-1.21 1.14-2.8.19-3.74Z\"/>","date month year event heart favourite subscribe valentines day"],"calendar-minus":["<path d=\"M16 19h6\"/><path d=\"M16 2v4\"/><path d=\"M21 15V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8.5\"/><path d=\"M3 10h18\"/><path d=\"M8 2v4\"/>","date day month year event delete remove"],"calendar-minus-2":["<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/><path d=\"M10 16h4\"/>","date day month year event delete remove"],"calendar-off":["<path d=\"M4.2 4.2A2 2 0 0 0 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 1.82-1.18\"/><path d=\"M21 15.5V6a2 2 0 0 0-2-2H9.5\"/><path d=\"M16 2v4\"/><path d=\"M3 10h7\"/><path d=\"M21 10h-5.5\"/><path d=\"m2 2 20 20\"/>","date day month year event delete remove"],"calendar-plus":["<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><path d=\"M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8\"/><path d=\"M3 10h18\"/><path d=\"M16 19h6\"/><path d=\"M19 16v6\"/>","date day month year event add subscribe create new"],"calendar-plus-2":["<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/><path d=\"M10 16h4\"/><path d=\"M12 14v4\"/>","date day month year event add subscribe create new"],"calendar-range":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M16 2v4\"/><path d=\"M3 10h18\"/><path d=\"M8 2v4\"/><path d=\"M17 14h-6\"/><path d=\"M13 18H7\"/><path d=\"M7 14h.01\"/><path d=\"M17 18h.01\"/>","date day month year event range period"],"calendar-search":["<path d=\"M16 2v4\"/><path d=\"M21 11.75V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7.25\"/><path d=\"m22 22-1.875-1.875\"/><path d=\"M3 10h18\"/><path d=\"M8 2v4\"/><circle cx=\"18\" cy=\"18\" r=\"3\"/>","date day month year events search"],"calendar-sync":["<path d=\"M11 10v4h4\"/><path d=\"m11 14 1.535-1.605a5 5 0 0 1 8 1.5\"/><path d=\"M16 2v4\"/><path d=\"m21 18-1.535 1.605a5 5 0 0 1-8-1.5\"/><path d=\"M21 22v-4h-4\"/><path d=\"M21 8.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4.3\"/><path d=\"M3 10h4\"/><path d=\"M8 2v4\"/>","repeat refresh reconnect transfer backup date month year event subscribe recurring schedule reminder automatic auto"],"calendar-x":["<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/><path d=\"m14 14-4 4\"/><path d=\"m10 14 4 4\"/>","date day month year event remove busy"],"calendar-x-2":["<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><path d=\"M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8\"/><path d=\"M3 10h18\"/><path d=\"m17 22 5-5\"/><path d=\"m17 17 5 5\"/>","date day month year event remove"],"camera":["<path d=\"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z\"/><circle cx=\"12\" cy=\"13\" r=\"3\"/>","photo webcam video"],"camera-off":["<line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\"/><path d=\"M7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16\"/><path d=\"M9.5 4h5L17 7h3a2 2 0 0 1 2 2v7.5\"/><path d=\"M14.121 15.121A3 3 0 1 1 9.88 10.88\"/>","photo webcam video"],"candy":["<path d=\"m9.5 7.5-2 2a4.95 4.95 0 1 0 7 7l2-2a4.95 4.95 0 1 0-7-7Z\"/><path d=\"M14 6.5v10\"/><path d=\"M10 7.5v10\"/><path d=\"m16 7 1-5 1.37.68A3 3 0 0 0 19.7 3H21v1.3c0 .46.1.92.32 1.33L22 7l-5 1\"/><path d=\"m8 17-1 5-1.37-.68A3 3 0 0 0 4.3 21H3v-1.3a3 3 0 0 0-.32-1.33L2 17l5-1\"/>","sugar food sweet"],"candy-cane":["<path d=\"M5.7 21a2 2 0 0 1-3.5-2l8.6-14a6 6 0 0 1 10.4 6 2 2 0 1 1-3.464-2 2 2 0 1 0-3.464-2Z\"/><path d=\"M17.75 7 15 2.1\"/><path d=\"M10.9 4.8 13 9\"/><path d=\"m7.9 9.7 2 4.4\"/><path d=\"M4.9 14.7 7 18.9\"/>","sugar food sweet christmas xmas"],"candy-off":["<path d=\"m8.5 8.5-1 1a4.95 4.95 0 0 0 7 7l1-1\"/><path d=\"M11.843 6.187A4.947 4.947 0 0 1 16.5 7.5a4.947 4.947 0 0 1 1.313 4.657\"/><path d=\"M14 16.5V14\"/><path d=\"M14 6.5v1.843\"/><path d=\"M10 10v7.5\"/><path d=\"m16 7 1-5 1.367.683A3 3 0 0 0 19.708 3H21v1.292a3 3 0 0 0 .317 1.341L22 7l-5 1\"/><path d=\"m8 17-1 5-1.367-.683A3 3 0 0 0 4.292 21H3v-1.292a3 3 0 0 0-.317-1.341L2 17l5-1\"/><line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\"/>","sugar free food sweet allergy intolerance diet"],"cannabis":["<path d=\"M12 22v-4\"/><path d=\"M7 12c-1.5 0-4.5 1.5-5 3 3.5 1.5 6 1 6 1-1.5 1.5-2 3.5-2 5 2.5 0 4.5-1.5 6-3 1.5 1.5 3.5 3 6 3 0-1.5-.5-3.5-2-5 0 0 2.5.5 6-1-.5-1.5-3.5-3-5-3 1.5-1 4-4 4-6-2.5 0-5.5 1.5-7 3 0-2.5-.5-5-2-7-1.5 2-2 4.5-2 7-1.5-1.5-4.5-3-7-3 0 2 2.5 5 4 6\"/>","cannabis weed leaf"],"captions":["<rect width=\"18\" height=\"14\" x=\"3\" y=\"5\" rx=\"2\" ry=\"2\"/><path d=\"M7 15h4M15 15h2M7 11h2M13 11h4\"/>","closed captions subtitles subhead transcription transcribe dialogue accessibility"],"captions-off":["<path d=\"M10.5 5H19a2 2 0 0 1 2 2v8.5\"/><path d=\"M17 11h-.5\"/><path d=\"M19 19H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2\"/><path d=\"m2 2 20 20\"/><path d=\"M7 11h4\"/><path d=\"M7 15h2.5\"/>","closed captions subtitles subhead transcription transcribe dialogue accessibility"],"car":["<path d=\"M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2\"/><circle cx=\"7\" cy=\"17\" r=\"2\"/><path d=\"M9 17h6\"/><circle cx=\"17\" cy=\"17\" r=\"2\"/>","vehicle drive trip journey"],"car-front":["<path d=\"m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8\"/><path d=\"M7 14h.01\"/><path d=\"M17 14h.01\"/><rect width=\"18\" height=\"8\" x=\"3\" y=\"10\" rx=\"2\"/><path d=\"M5 18v2\"/><path d=\"M19 18v2\"/>","vehicle drive trip journey"],"car-taxi-front":["<path d=\"M10 2h4\"/><path d=\"m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8\"/><path d=\"M7 14h.01\"/><path d=\"M17 14h.01\"/><rect width=\"18\" height=\"8\" x=\"3\" y=\"10\" rx=\"2\"/><path d=\"M5 18v2\"/><path d=\"M19 18v2\"/>","cab vehicle drive trip journey"],"caravan":["<path d=\"M18 19V9a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v8a2 2 0 0 0 2 2h2\"/><path d=\"M2 9h3a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H2\"/><path d=\"M22 17v1a1 1 0 0 1-1 1H10v-9a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v9\"/><circle cx=\"8\" cy=\"19\" r=\"2\"/>","trailer tow camping campsite mobile home holiday nomadic wilderness outdoors"],"carrot":["<path d=\"M2.27 21.7s9.87-3.5 12.73-6.36a4.5 4.5 0 0 0-6.36-6.37C5.77 11.84 2.27 21.7 2.27 21.7zM8.64 14l-2.05-2.04M15.34 15l-2.46-2.46\"/><path d=\"M22 9s-1.33-2-3.5-2C16.86 7 15 9 15 9s1.33 2 3.5 2S22 9 22 9z\"/><path d=\"M15 2s-2 1.33-2 3.5S15 9 15 9s2-1.84 2-3.5C17 3.33 15 2 15 2z\"/>","vegetable food eat"],"case-lower":["<circle cx=\"7\" cy=\"12\" r=\"3\"/><path d=\"M10 9v6\"/><circle cx=\"17\" cy=\"12\" r=\"3\"/><path d=\"M14 7v8\"/>","text letters characters font typography"],"case-sensitive":["<path d=\"m3 15 4-8 4 8\"/><path d=\"M4 13h6\"/><circle cx=\"18\" cy=\"12\" r=\"3\"/><path d=\"M21 9v6\"/>","text letters characters font typography"],"case-upper":["<path d=\"m3 15 4-8 4 8\"/><path d=\"M4 13h6\"/><path d=\"M15 11h4.5a2 2 0 0 1 0 4H15V7h4a2 2 0 0 1 0 4\"/>","text letters characters font typography"],"cassette-tape":["<rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"/><circle cx=\"8\" cy=\"10\" r=\"2\"/><path d=\"M8 12h8\"/><circle cx=\"16\" cy=\"10\" r=\"2\"/><path d=\"m6 20 .7-2.9A1.4 1.4 0 0 1 8.1 16h7.8a1.4 1.4 0 0 1 1.4 1l.7 3\"/>","audio music recording play"],"cast":["<path d=\"M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6\"/><path d=\"M2 12a9 9 0 0 1 8 8\"/><path d=\"M2 16a5 5 0 0 1 4 4\"/><line x1=\"2\" x2=\"2.01\" y1=\"20\" y2=\"20\"/>","chromecast airplay screen"],"castle":["<path d=\"M22 20v-9H2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2Z\"/><path d=\"M18 11V4H6v7\"/><path d=\"M15 22v-4a3 3 0 0 0-3-3a3 3 0 0 0-3 3v4\"/><path d=\"M22 11V9\"/><path d=\"M2 11V9\"/><path d=\"M6 4V2\"/><path d=\"M18 4V2\"/><path d=\"M10 4V2\"/><path d=\"M14 4V2\"/>","fortress stronghold palace chateau building"],"cat":["<path d=\"M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7 1.39-.58 4.72.23 6.5 2.23A9.04 9.04 0 0 1 12 5Z\"/><path d=\"M8 14v.5\"/><path d=\"M16 14v.5\"/><path d=\"M11.25 16.25h1.5L12 17l-.75-.75Z\"/>","animal pet kitten feline"],"cctv":["<path d=\"M16.75 12h3.632a1 1 0 0 1 .894 1.447l-2.034 4.069a1 1 0 0 1-1.708.134l-2.124-2.97\"/><path d=\"M17.106 9.053a1 1 0 0 1 .447 1.341l-3.106 6.211a1 1 0 0 1-1.342.447L3.61 12.3a2.92 2.92 0 0 1-1.3-3.91L3.69 5.6a2.92 2.92 0 0 1 3.92-1.3z\"/><path d=\"M2 19h3.76a2 2 0 0 0 1.8-1.1L9 15\"/><path d=\"M2 21v-4\"/><path d=\"M7 9h.01\"/>","camera surveillance recording film videotape crime watching"],"chart-area":["<path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><path d=\"M7 11.207a.5.5 0 0 1 .146-.353l2-2a.5.5 0 0 1 .708 0l3.292 3.292a.5.5 0 0 0 .708 0l4.292-4.292a.5.5 0 0 1 .854.353V16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1z\"/>","statistics analytics diagram graph area"],"chart-bar":["<path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><path d=\"M7 16h8\"/><path d=\"M7 11h12\"/><path d=\"M7 6h3\"/>","statistics analytics diagram graph"],"chart-bar-big":["<path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><rect x=\"7\" y=\"13\" width=\"9\" height=\"4\" rx=\"1\"/><rect x=\"7\" y=\"5\" width=\"12\" height=\"4\" rx=\"1\"/>","statistics analytics diagram graph"],"chart-bar-decreasing":["<path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><path d=\"M7 11h8\"/><path d=\"M7 16h3\"/><path d=\"M7 6h12\"/>","statistics analytics diagram graph trending down"],"chart-bar-increasing":["<path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><path d=\"M7 11h8\"/><path d=\"M7 16h12\"/><path d=\"M7 6h3\"/>","statistics analytics diagram graph trending up"],"chart-bar-stacked":["<path d=\"M11 13v4\"/><path d=\"M15 5v4\"/><path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><rect x=\"7\" y=\"13\" width=\"9\" height=\"4\" rx=\"1\"/><rect x=\"7\" y=\"5\" width=\"12\" height=\"4\" rx=\"1\"/>","statistics analytics diagram graph multivariate categorical comparison"],"chart-candlestick":["<path d=\"M9 5v4\"/><rect width=\"4\" height=\"6\" x=\"7\" y=\"9\" rx=\"1\"/><path d=\"M9 15v2\"/><path d=\"M17 3v2\"/><rect width=\"4\" height=\"8\" x=\"15\" y=\"5\" rx=\"1\"/><path d=\"M17 13v3\"/><path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/>","trading trader financial markets portfolio assets prices value valuation commodities currencies currency stocks exchange hedge fund statistics analytics diagram graph"],"chart-column":["<path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><path d=\"M18 17V9\"/><path d=\"M13 17V5\"/><path d=\"M8 17v-3\"/>","statistics analytics diagram graph"],"chart-column-big":["<path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><rect x=\"15\" y=\"5\" width=\"4\" height=\"12\" rx=\"1\"/><rect x=\"7\" y=\"8\" width=\"4\" height=\"9\" rx=\"1\"/>","statistics analytics diagram graph"],"chart-column-decreasing":["<path d=\"M13 17V9\"/><path d=\"M18 17v-3\"/><path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><path d=\"M8 17V5\"/>","statistics analytics diagram graph trending down"],"chart-column-increasing":["<path d=\"M13 17V9\"/><path d=\"M18 17V5\"/><path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><path d=\"M8 17v-3\"/>","statistics analytics diagram graph trending up"],"chart-column-stacked":["<path d=\"M11 13H7\"/><path d=\"M19 9h-4\"/><path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><rect x=\"15\" y=\"5\" width=\"4\" height=\"12\" rx=\"1\"/><rect x=\"7\" y=\"8\" width=\"4\" height=\"9\" rx=\"1\"/>","statistics analytics diagram graph multivariate categorical comparison"],"chart-gantt":["<path d=\"M10 6h8\"/><path d=\"M12 16h6\"/><path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><path d=\"M8 11h7\"/>","diagram graph timeline planning"],"chart-line":["<path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><path d=\"m19 9-5 5-4-4-3 3\"/>","statistics analytics diagram graph"],"chart-network":["<path d=\"m13.11 7.664 1.78 2.672\"/><path d=\"m14.162 12.788-3.324 1.424\"/><path d=\"m20 4-6.06 1.515\"/><path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><circle cx=\"12\" cy=\"6\" r=\"2\"/><circle cx=\"16\" cy=\"12\" r=\"2\"/><circle cx=\"9\" cy=\"15\" r=\"2\"/>","statistics analytics diagram graph topology cluster web nodes connections edges"],"chart-no-axes-column":["<line x1=\"18\" x2=\"18\" y1=\"20\" y2=\"10\"/><line x1=\"12\" x2=\"12\" y1=\"20\" y2=\"4\"/><line x1=\"6\" x2=\"6\" y1=\"20\" y2=\"14\"/>","statistics analytics diagram graph"],"chart-no-axes-column-decreasing":["<path d=\"M12 20V10\"/><path d=\"M18 20v-4\"/><path d=\"M6 20V4\"/>","statistics analytics diagram graph trending down"],"chart-no-axes-column-increasing":["<line x1=\"12\" x2=\"12\" y1=\"20\" y2=\"10\"/><line x1=\"18\" x2=\"18\" y1=\"20\" y2=\"4\"/><line x1=\"6\" x2=\"6\" y1=\"20\" y2=\"16\"/>","statistics analytics diagram graph trending up"],"chart-no-axes-combined":["<path d=\"M12 16v5\"/><path d=\"M16 14v7\"/><path d=\"M20 10v11\"/><path d=\"m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15\"/><path d=\"M4 18v3\"/><path d=\"M8 14v7\"/>","statistics analytics diagram graph trending up"],"chart-no-axes-gantt":["<path d=\"M8 6h10\"/><path d=\"M6 12h9\"/><path d=\"M11 18h7\"/>","projects manage overview roadmap plan intentions timeline deadline date event range period productivity work agile code coding"],"chart-pie":["<path d=\"M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z\"/><path d=\"M21.21 15.89A10 10 0 1 1 8 2.83\"/>","statistics analytics diagram presentation"],"chart-spline":["<path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><path d=\"M7 16c.5-2 1.5-7 4-7 2 0 2 3 4 3 2.5 0 4.5-5 5-7\"/>","statistics analytics diagram graph curve continuous smooth polynomial quadratic function interpolation"],"check":["<path d=\"M20 6 9 17l-5-5\"/>","done todo tick complete task"],"check-check":["<path d=\"M18 6 7 17l-5-5\"/><path d=\"m22 10-7.5 7.5L13 16\"/>","done received double todo tick complete task"],"chef-hat":["<path d=\"M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z\"/><path d=\"M6 17h12\"/>","cooking food kitchen restaurant"],"cherry":["<path d=\"M2 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3-2.5-2-5 .24-5 3Z\"/><path d=\"M12 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3-2.5-2-5 .24-5 3Z\"/><path d=\"M7 14c3.22-2.91 4.29-8.75 5-12 1.66 2.38 4.94 9 5 12\"/><path d=\"M22 9c-4.29 0-7.14-2.33-10-7 5.71 0 10 4.67 10 7Z\"/>","fruit food"],"chevron-down":["<path d=\"m6 9 6 6 6-6\"/>","backwards reverse slow dropdown"],"chevron-first":["<path d=\"m17 18-6-6 6-6\"/><path d=\"M7 6v12\"/>","previous music"],"chevron-last":["<path d=\"m7 18 6-6-6-6\"/><path d=\"M17 6v12\"/>","skip next music"],"chevron-left":["<path d=\"m15 18-6-6 6-6\"/>","back previous less than fewer menu <"],"chevron-right":["<path d=\"m9 18 6-6-6-6\"/>","forward next more than greater menu code coding command line terminal prompt shell >"],"chevron-up":["<path d=\"m18 15-6-6-6 6\"/>","caret keyboard mac control ctrl superscript exponential power ahead fast ^ dropdown"],"chevrons-down":["<path d=\"m7 6 5 5 5-5\"/><path d=\"m7 13 5 5 5-5\"/>","backwards reverse slower"],"chevrons-down-up":["<path d=\"m7 20 5-5 5 5\"/><path d=\"m7 4 5 5 5-5\"/>","collapse fold vertical"],"chevrons-left":["<path d=\"m11 17-5-5 5-5\"/><path d=\"m18 17-5-5 5-5\"/>","turn corner"],"chevrons-left-right":["<path d=\"m9 7-5 5 5 5\"/><path d=\"m15 7 5 5-5 5\"/>","expand horizontal unfold"],"chevrons-left-right-ellipsis":["<path d=\"m18 8 4 4-4 4\"/><path d=\"m6 8-4 4 4 4\"/><path d=\"M8 12h.01\"/><path d=\"M12 12h.01\"/><path d=\"M16 12h.01\"/>","internet network connection cable lan port router switch hub modem web online networking communication socket plug slot controller connector interface console signal data input"],"chevrons-right":["<path d=\"m6 17 5-5-5-5\"/><path d=\"m13 17 5-5-5-5\"/>","turn corner"],"chevrons-right-left":["<path d=\"m20 17-5-5 5-5\"/><path d=\"m4 17 5-5-5-5\"/>","collapse fold horizontal"],"chevrons-up":["<path d=\"m17 11-5-5-5 5\"/><path d=\"m17 18-5-5-5 5\"/>","forward ahead faster speed boost"],"chevrons-up-down":["<path d=\"m7 15 5 5 5-5\"/><path d=\"m7 9 5-5 5 5\"/>","expand unfold vertical"],"chrome":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><line x1=\"21.17\" x2=\"12\" y1=\"8\" y2=\"8\"/><line x1=\"3.95\" x2=\"8.54\" y1=\"6.06\" y2=\"14\"/><line x1=\"10.88\" x2=\"15.46\" y1=\"21.94\" y2=\"14\"/>","browser logo"],"church":["<path d=\"M10 9h4\"/><path d=\"M12 7v5\"/><path d=\"M14 22v-4a2 2 0 0 0-4 0v4\"/><path d=\"M18 22V5.618a1 1 0 0 0-.553-.894l-4.553-2.277a2 2 0 0 0-1.788 0L6.553 4.724A1 1 0 0 0 6 5.618V22\"/><path d=\"m18 7 3.447 1.724a1 1 0 0 1 .553.894V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9.618a1 1 0 0 1 .553-.894L6 7\"/>","temple building"],"cigarette":["<path d=\"M17 12H3a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h14\"/><path d=\"M18 8c0-2.5-2-2.5-2-5\"/><path d=\"M21 16a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\"/><path d=\"M22 8c0-2.5-2-2.5-2-5\"/><path d=\"M7 12v4\"/>","smoking"],"cigarette-off":["<path d=\"M12 12H3a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h13\"/><path d=\"M18 8c0-2.5-2-2.5-2-5\"/><path d=\"m2 2 20 20\"/><path d=\"M21 12a1 1 0 0 1 1 1v2a1 1 0 0 1-.5.866\"/><path d=\"M22 8c0-2.5-2-2.5-2-5\"/><path d=\"M7 12v4\"/>","smoking no-smoking"],"circle":["<circle cx=\"12\" cy=\"12\" r=\"10\"/>","off zero record shape"],"circle-alert":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"12\"/><line x1=\"12\" x2=\"12.01\" y1=\"16\" y2=\"16\"/>","warning alert danger exclamation mark"],"circle-arrow-down":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 8v8\"/><path d=\"m8 12 4 4 4-4\"/>","backwards reverse direction south sign button"],"circle-arrow-left":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M16 12H8\"/><path d=\"m12 8-4 4 4 4\"/>","previous back direction west sign turn button <-"],"circle-arrow-out-down-left":["<path d=\"M2 12a10 10 0 1 1 10 10\"/><path d=\"m2 22 10-10\"/><path d=\"M8 22H2v-6\"/>","outwards direction south-west diagonal"],"circle-arrow-out-down-right":["<path d=\"M12 22a10 10 0 1 1 10-10\"/><path d=\"M22 22 12 12\"/><path d=\"M22 16v6h-6\"/>","outwards direction south-east diagonal"],"circle-arrow-out-up-left":["<path d=\"M2 8V2h6\"/><path d=\"m2 2 10 10\"/><path d=\"M12 2A10 10 0 1 1 2 12\"/>","outwards direction north-west diagonal keyboard button escape"],"circle-arrow-out-up-right":["<path d=\"M22 12A10 10 0 1 1 12 2\"/><path d=\"M22 2 12 12\"/><path d=\"M16 2h6v6\"/>","outwards direction north-east diagonal"],"circle-arrow-right":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M8 12h8\"/><path d=\"m12 16 4-4-4-4\"/>","next forward direction east sign turn button ->"],"circle-arrow-up":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m16 12-4-4-4 4\"/><path d=\"M12 16V8\"/>","forward direction north sign button"],"circle-check":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m9 12 2 2 4-4\"/>","done todo tick complete task"],"circle-check-big":["<path d=\"M21.801 10A10 10 0 1 1 17 3.335\"/><path d=\"m9 11 3 3L22 4\"/>","done todo tick complete task"],"circle-chevron-down":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m16 10-4 4-4-4\"/>","back menu"],"circle-chevron-left":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m14 16-4-4 4-4\"/>","back previous less than fewer menu <"],"circle-chevron-right":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m10 8 4 4-4 4\"/>","back more than greater menu >"],"circle-chevron-up":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m8 14 4-4 4 4\"/>","caret ahead menu ^"],"circle-dashed":["<path d=\"M10.1 2.182a10 10 0 0 1 3.8 0\"/><path d=\"M13.9 21.818a10 10 0 0 1-3.8 0\"/><path d=\"M17.609 3.721a10 10 0 0 1 2.69 2.7\"/><path d=\"M2.182 13.9a10 10 0 0 1 0-3.8\"/><path d=\"M20.279 17.609a10 10 0 0 1-2.7 2.69\"/><path d=\"M21.818 10.1a10 10 0 0 1 0 3.8\"/><path d=\"M3.721 6.391a10 10 0 0 1 2.7-2.69\"/><path d=\"M6.391 20.279a10 10 0 0 1-2.69-2.7\"/>","pending dot progress issue draft code coding version control"],"circle-divide":["<line x1=\"8\" x2=\"16\" y1=\"12\" y2=\"12\"/><line x1=\"12\" x2=\"12\" y1=\"16\" y2=\"16\"/><line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"8\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>","calculate math \u00f7 /"],"circle-dollar-sign":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8\"/><path d=\"M12 18V6\"/>","monetization marketing currency money payment"],"circle-dot":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/>","pending dot progress issue code coding version control choices multiple choice choose"],"circle-dot-dashed":["<path d=\"M10.1 2.18a9.93 9.93 0 0 1 3.8 0\"/><path d=\"M17.6 3.71a9.95 9.95 0 0 1 2.69 2.7\"/><path d=\"M21.82 10.1a9.93 9.93 0 0 1 0 3.8\"/><path d=\"M20.29 17.6a9.95 9.95 0 0 1-2.7 2.69\"/><path d=\"M13.9 21.82a9.94 9.94 0 0 1-3.8 0\"/><path d=\"M6.4 20.29a9.95 9.95 0 0 1-2.69-2.7\"/><path d=\"M2.18 13.9a9.93 9.93 0 0 1 0-3.8\"/><path d=\"M3.71 6.4a9.95 9.95 0 0 1 2.7-2.69\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/>","pending dot progress issue draft code coding version control"],"circle-ellipsis":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M17 12h.01\"/><path d=\"M12 12h.01\"/><path d=\"M7 12h.01\"/>","ellipsis et cetera etc loader loading progress pending throbber menu options operator code spread rest more further extra overflow dots \u2026 ..."],"circle-equal":["<path d=\"M7 10h10\"/><path d=\"M7 14h10\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>","calculate shape ="],"circle-fading-arrow-up":["<path d=\"M12 2a10 10 0 0 1 7.38 16.75\"/><path d=\"m16 12-4-4-4 4\"/><path d=\"M12 16V8\"/><path d=\"M2.5 8.875a10 10 0 0 0-.5 3\"/><path d=\"M2.83 16a10 10 0 0 0 2.43 3.4\"/><path d=\"M4.636 5.235a10 10 0 0 1 .891-.857\"/><path d=\"M8.644 21.42a10 10 0 0 0 7.631-.38\"/>","north up upgrade improve circle button"],"circle-fading-plus":["<path d=\"M12 2a10 10 0 0 1 7.38 16.75\"/><path d=\"M12 8v8\"/><path d=\"M16 12H8\"/><path d=\"M2.5 8.875a10 10 0 0 0-.5 3\"/><path d=\"M2.83 16a10 10 0 0 0 2.43 3.4\"/><path d=\"M4.636 5.235a10 10 0 0 1 .891-.857\"/><path d=\"M8.644 21.42a10 10 0 0 0 7.631-.38\"/>","stories social media instagram facebook meta snapchat sharing content"],"circle-gauge":["<path d=\"M15.6 2.7a10 10 0 1 0 5.7 5.7\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"M13.4 10.6 19 5\"/>","dashboard dial meter speed pressure measure level"],"circle-help":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"/><path d=\"M12 17h.01\"/>","question mark"],"circle-minus":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M8 12h8\"/>","subtract remove decrease reduce calculate line operator code coding minimum downgrade -"],"circle-off":["<path d=\"m2 2 20 20\"/><path d=\"M8.35 2.69A10 10 0 0 1 21.3 15.65\"/><path d=\"M19.08 19.08A10 10 0 1 1 4.92 4.92\"/>","diameter zero \u00d8 nothing null void cancel ban no stop forbidden prohibited error incorrect mistake wrong failure"],"circle-parking":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9 17V7h4a3 3 0 0 1 0 6H9\"/>","parking lot car park"],"circle-parking-off":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m5 5 14 14\"/><path d=\"M13 13a3 3 0 1 0 0-6H9v2\"/><path d=\"M9 17v-2.34\"/>","parking lot car park no parking"],"circle-pause":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><line x1=\"10\" x2=\"10\" y1=\"15\" y2=\"9\"/><line x1=\"14\" x2=\"14\" y1=\"15\" y2=\"9\"/>","music audio stop"],"circle-percent":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m15 9-6 6\"/><path d=\"M9 9h.01\"/><path d=\"M15 15h.01\"/>","verified unverified sale discount offer marketing sticker price tag"],"circle-play":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><polygon points=\"10 8 16 12 10 16 10 8\"/>","music start run"],"circle-plus":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M8 12h8\"/><path d=\"M12 8v8\"/>","add new increase increment positive calculate crosshair aim target scope sight reticule maximum upgrade extra operator join concatenate code coding +"],"circle-power":["<path d=\"M12 7v4\"/><path d=\"M7.998 9.003a5 5 0 1 0 8-.005\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>","on off device switch toggle binary boolean reboot restart button keyboard troubleshoot"],"circle-slash":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><line x1=\"9\" x2=\"15\" y1=\"15\" y2=\"9\"/>","diameter zero \u00d8 nothing null void cancel ban no stop forbidden prohibited error incorrect mistake wrong failure divide division or /"],"circle-slash-2":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M22 2 2 22\"/>","diameter zero \u00d8 nothing null void ban math divide division half split /"],"circle-stop":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><rect x=\"9\" y=\"9\" width=\"6\" height=\"6\" rx=\"1\"/>","media music"],"circle-user":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/><path d=\"M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662\"/>","person account contact"],"circle-user-round":["<path d=\"M18 20a6 6 0 0 0-12 0\"/><circle cx=\"12\" cy=\"10\" r=\"4\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>","person account contact"],"circle-x":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m15 9-6 6\"/><path d=\"m9 9 6 6\"/>","cancel close delete remove times clear error incorrect wrong mistake failure linter multiply multiplication"],"circuit-board":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M11 9h4a2 2 0 0 0 2-2V3\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/><path d=\"M7 21v-4a2 2 0 0 1 2-2h4\"/><circle cx=\"15\" cy=\"15\" r=\"2\"/>","computing electricity electronics"],"citrus":["<path d=\"M21.66 17.67a1.08 1.08 0 0 1-.04 1.6A12 12 0 0 1 4.73 2.38a1.1 1.1 0 0 1 1.61-.04z\"/><path d=\"M19.65 15.66A8 8 0 0 1 8.35 4.34\"/><path d=\"m14 10-5.5 5.5\"/><path d=\"M14 17.85V10H6.15\"/>","lemon orange grapefruit fruit"],"clapperboard":["<path d=\"M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z\"/><path d=\"m6.2 5.3 3.1 3.9\"/><path d=\"m12.4 3.4 3.1 4\"/><path d=\"M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z\"/>","movie film video camera cinema cut action television tv show entertainment"],"clipboard":["<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\"/>","copy paste"],"clipboard-check":["<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\"/><path d=\"m9 14 2 2 4-4\"/>","copied pasted done todo tick complete task"],"clipboard-copy":["<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\"/><path d=\"M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v4\"/><path d=\"M21 14H11\"/><path d=\"m15 10-4 4 4 4\"/>","copy paste"],"clipboard-list":["<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\"/><path d=\"M12 11h4\"/><path d=\"M12 16h4\"/><path d=\"M8 11h.01\"/><path d=\"M8 16h.01\"/>","copy paste tasks"],"clipboard-minus":["<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\"/><path d=\"M9 14h6\"/>","copy delete remove erase document medical report doctor"],"clipboard-paste":["<path d=\"M15 2H9a1 1 0 0 0-1 1v2c0 .6.4 1 1 1h6c.6 0 1-.4 1-1V3c0-.6-.4-1-1-1Z\"/><path d=\"M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2M16 4h2a2 2 0 0 1 2 2v2M11 14h10\"/><path d=\"m17 10 4 4-4 4\"/>","copy paste"],"clipboard-pen":["<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5.5\"/><path d=\"M4 13.5V6a2 2 0 0 1 2-2h2\"/><path d=\"M13.378 15.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/>","paste signature"],"clipboard-pen-line":["<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\"/><path d=\"M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-.5\"/><path d=\"M16 4h2a2 2 0 0 1 1.73 1\"/><path d=\"M8 18h1\"/><path d=\"M21.378 12.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/>","paste"],"clipboard-plus":["<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\"/><path d=\"M9 14h6\"/><path d=\"M12 17v-6\"/>","copy paste add create new document medical report doctor"],"clipboard-type":["<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\"/><path d=\"M9 12v-1h6v1\"/><path d=\"M11 17h2\"/><path d=\"M12 11v6\"/>","paste format text"],"clipboard-x":["<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\"/><path d=\"m15 11-6 6\"/><path d=\"m9 11 6 6\"/>","copy paste discard remove"],"clock":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 16 14\"/>","time watch alarm"],"clock-1":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 14.5 8\"/>","time watch alarm"],"clock-10":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 8 10\"/>","time watch alarm"],"clock-11":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 9.5 8\"/>","time watch alarm"],"clock-12":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12\"/>","time watch alarm noon midnight"],"clock-2":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 16 10\"/>","time watch alarm"],"clock-3":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 16.5 12\"/>","time watch alarm"],"clock-4":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 16 14\"/>","time watch alarm"],"clock-5":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 14.5 16\"/>","time watch alarm"],"clock-6":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 12 16.5\"/>","time watch alarm"],"clock-7":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 9.5 16\"/>","time watch alarm"],"clock-8":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 8 14\"/>","time watch alarm"],"clock-9":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 7.5 12\"/>","time watch alarm"],"clock-alert":["<path d=\"M12 6v6l4 2\"/><path d=\"M16 21.16a10 10 0 1 1 5-13.516\"/><path d=\"M20 11.5v6\"/><path d=\"M20 21.5h.01\"/>","time watch alarm warning wrong"],"clock-arrow-down":["<path d=\"M12.338 21.994A10 10 0 1 1 21.925 13.227\"/><path d=\"M12 6v6l2 1\"/><path d=\"m14 18 4 4 4-4\"/><path d=\"M18 14v8\"/>","time watch alarm sort order ascending descending increasing decreasing rising falling"],"clock-arrow-up":["<path d=\"M13.228 21.925A10 10 0 1 1 21.994 12.338\"/><path d=\"M12 6v6l1.562.781\"/><path d=\"m14 18 4-4 4 4\"/><path d=\"M18 22v-8\"/>","time watch alarm sort order ascending descending increasing decreasing rising falling"],"cloud":["<path d=\"M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z\"/>","weather"],"cloud-alert":["<path d=\"M12 12v4\"/><path d=\"M12 20h.01\"/><path d=\"M17 18h.5a1 1 0 0 0 0-9h-1.79A7 7 0 1 0 7 17.708\"/>","weather danger warning alert error sync network exclamation"],"cloud-cog":["<circle cx=\"12\" cy=\"17\" r=\"3\"/><path d=\"M4.2 15.1A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.2\"/><path d=\"m15.7 18.4-.9-.3\"/><path d=\"m9.2 15.9-.9-.3\"/><path d=\"m10.6 20.7.3-.9\"/><path d=\"m13.1 14.2.3-.9\"/><path d=\"m13.6 20.7-.4-1\"/><path d=\"m10.8 14.3-.4-1\"/><path d=\"m8.3 18.6 1-.4\"/><path d=\"m14.7 15.8 1-.4\"/>","computing ai cluster network"],"cloud-download":["<path d=\"M12 13v8l-4-4\"/><path d=\"m12 21 4-4\"/><path d=\"M4.393 15.269A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.436 8.284\"/>","import"],"cloud-drizzle":["<path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\"/><path d=\"M8 19v1\"/><path d=\"M8 14v1\"/><path d=\"M16 19v1\"/><path d=\"M16 14v1\"/><path d=\"M12 21v1\"/><path d=\"M12 16v1\"/>","weather shower"],"cloud-fog":["<path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\"/><path d=\"M16 17H7\"/><path d=\"M17 21H9\"/>","weather mist"],"cloud-hail":["<path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\"/><path d=\"M16 14v2\"/><path d=\"M8 14v2\"/><path d=\"M16 20h.01\"/><path d=\"M8 20h.01\"/><path d=\"M12 16v2\"/><path d=\"M12 22h.01\"/>","weather rainfall"],"cloud-lightning":["<path d=\"M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973\"/><path d=\"m13 12-3 5h4l-3 5\"/>","weather bolt"],"cloud-moon":["<path d=\"M10.188 8.5A6 6 0 0 1 16 4a1 1 0 0 0 6 6 6 6 0 0 1-3 5.197\"/><path d=\"M13 16a3 3 0 1 1 0 6H7a5 5 0 1 1 4.9-6Z\"/>","weather night"],"cloud-moon-rain":["<path d=\"M10.188 8.5A6 6 0 0 1 16 4a1 1 0 0 0 6 6 6 6 0 0 1-3 5.197\"/><path d=\"M11 20v2\"/><path d=\"M3 20a5 5 0 1 1 8.9-4H13a3 3 0 0 1 2 5.24\"/><path d=\"M7 19v2\"/>","weather partly night rainfall"],"cloud-off":["<path d=\"m2 2 20 20\"/><path d=\"M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193\"/><path d=\"M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07\"/>","disconnect"],"cloud-rain":["<path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\"/><path d=\"M16 14v6\"/><path d=\"M8 14v6\"/><path d=\"M12 16v6\"/>","weather rainfall"],"cloud-rain-wind":["<path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\"/><path d=\"m9.2 22 3-7\"/><path d=\"m9 13-3 7\"/><path d=\"m17 13-3 7\"/>","weather rainfall"],"cloud-snow":["<path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\"/><path d=\"M8 15h.01\"/><path d=\"M8 19h.01\"/><path d=\"M12 17h.01\"/><path d=\"M12 21h.01\"/><path d=\"M16 15h.01\"/><path d=\"M16 19h.01\"/>","weather blizzard"],"cloud-sun":["<path d=\"M12 2v2\"/><path d=\"m4.93 4.93 1.41 1.41\"/><path d=\"M20 12h2\"/><path d=\"m19.07 4.93-1.41 1.41\"/><path d=\"M15.947 12.65a4 4 0 0 0-5.925-4.128\"/><path d=\"M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z\"/>","weather partly"],"cloud-sun-rain":["<path d=\"M12 2v2\"/><path d=\"m4.93 4.93 1.41 1.41\"/><path d=\"M20 12h2\"/><path d=\"m19.07 4.93-1.41 1.41\"/><path d=\"M15.947 12.65a4 4 0 0 0-5.925-4.128\"/><path d=\"M3 20a5 5 0 1 1 8.9-4H13a3 3 0 0 1 2 5.24\"/><path d=\"M11 20v2\"/><path d=\"M7 19v2\"/>","weather partly rainfall"],"cloud-upload":["<path d=\"M12 13v8\"/><path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\"/><path d=\"m8 17 4-4 4 4\"/>","file"],"cloudy":["<path d=\"M17.5 21H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z\"/><path d=\"M22 10a3 3 0 0 0-3-3h-2.207a5.502 5.502 0 0 0-10.702.5\"/>","weather clouds"],"clover":["<path d=\"M16.17 7.83 2 22\"/><path d=\"M4.02 12a2.827 2.827 0 1 1 3.81-4.17A2.827 2.827 0 1 1 12 4.02a2.827 2.827 0 1 1 4.17 3.81A2.827 2.827 0 1 1 19.98 12a2.827 2.827 0 1 1-3.81 4.17A2.827 2.827 0 1 1 12 19.98a2.827 2.827 0 1 1-4.17-3.81A1 1 0 1 1 4 12\"/><path d=\"m7.83 7.83 8.34 8.34\"/>","leaf luck plant"],"club":["<path d=\"M17.28 9.05a5.5 5.5 0 1 0-10.56 0A5.5 5.5 0 1 0 12 17.66a5.5 5.5 0 1 0 5.28-8.6Z\"/><path d=\"M12 17.66L12 22\"/>","shape suit playing cards"],"code":["<polyline points=\"16 18 22 12 16 6\"/><polyline points=\"8 6 2 12 8 18\"/>","source programming html xml"],"code-xml":["<path d=\"m18 16 4-4-4-4\"/><path d=\"m6 8-4 4 4 4\"/><path d=\"m14.5 4-5 16\"/>","source programming html xml"],"codepen":["<polygon points=\"12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2\"/><line x1=\"12\" x2=\"12\" y1=\"22\" y2=\"15.5\"/><polyline points=\"22 8.5 12 15.5 2 8.5\"/><polyline points=\"2 15.5 12 8.5 22 15.5\"/><line x1=\"12\" x2=\"12\" y1=\"2\" y2=\"8.5\"/>","logo"],"codesandbox":["<path d=\"M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z\"/><polyline points=\"7.5 4.21 12 6.81 16.5 4.21\"/><polyline points=\"7.5 19.79 7.5 14.6 3 12\"/><polyline points=\"21 12 16.5 14.6 16.5 19.79\"/><polyline points=\"3.27 6.96 12 12.01 20.73 6.96\"/><line x1=\"12\" x2=\"12\" y1=\"22.08\" y2=\"12\"/>","logo"],"coffee":["<path d=\"M10 2v2\"/><path d=\"M14 2v2\"/><path d=\"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1\"/><path d=\"M6 2v2\"/>","drink cup mug tea cafe hot beverage"],"cog":["<path d=\"M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z\"/><path d=\"M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z\"/><path d=\"M12 2v2\"/><path d=\"M12 22v-2\"/><path d=\"m17 20.66-1-1.73\"/><path d=\"M11 10.27 7 3.34\"/><path d=\"m20.66 17-1.73-1\"/><path d=\"m3.34 7 1.73 1\"/><path d=\"M14 12h8\"/><path d=\"M2 12h2\"/><path d=\"m20.66 7-1.73 1\"/><path d=\"m3.34 17 1.73-1\"/><path d=\"m17 3.34-1 1.73\"/><path d=\"m11 13.73-4 6.93\"/>","computing settings cog edit gear preferences"],"coins":["<circle cx=\"8\" cy=\"8\" r=\"6\"/><path d=\"M18.09 10.37A6 6 0 1 1 10.34 18\"/><path d=\"M7 6h1v4\"/><path d=\"m16.71 13.88.7.71-2.82 2.82\"/>","money cash finance gamble"],"columns-2":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M12 3v18\"/>","lines list queue preview panel parallel series split vertical horizontal half center middle even sidebar drawer gutter fold reflow typography pagination pages"],"columns-3":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/><path d=\"M15 3v18\"/>","lines list queue preview parallel series split vertical horizontal thirds triple center middle alignment even sidebars drawers gutters fold reflow typography pagination pages"],"columns-4":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M7.5 3v18\"/><path d=\"M12 3v18\"/><path d=\"M16.5 3v18\"/>","lines list queue preview parallel series split vertical horizontal thirds triple center middle alignment even sidebars drawers gutters fold reflow typography pagination pages prison"],"combine":["<path d=\"M10 18H5a3 3 0 0 1-3-3v-1\"/><path d=\"M14 2a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2\"/><path d=\"M20 2a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2\"/><path d=\"m7 21 3-3-3-3\"/><rect x=\"14\" y=\"14\" width=\"8\" height=\"8\" rx=\"2\"/><rect x=\"2\" y=\"2\" width=\"8\" height=\"8\" rx=\"2\"/>","cubes packages parts units collection cluster combine gather merge"],"command":["<path d=\"M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3\"/>","keyboard key mac cmd button"],"compass":["<path d=\"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>","direction north east south west safari browser"],"component":["<path d=\"M15.536 11.293a1 1 0 0 0 0 1.414l2.376 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414l-2.377-2.377a1 1 0 0 0-1.414 0z\"/><path d=\"M2.297 11.293a1 1 0 0 0 0 1.414l2.377 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414L6.088 8.916a1 1 0 0 0-1.414 0z\"/><path d=\"M8.916 17.912a1 1 0 0 0 0 1.415l2.377 2.376a1 1 0 0 0 1.414 0l2.377-2.376a1 1 0 0 0 0-1.415l-2.377-2.376a1 1 0 0 0-1.414 0z\"/><path d=\"M8.916 4.674a1 1 0 0 0 0 1.414l2.377 2.376a1 1 0 0 0 1.414 0l2.377-2.376a1 1 0 0 0 0-1.414l-2.377-2.377a1 1 0 0 0-1.414 0z\"/>","design element group module part symbol"],"computer":["<rect width=\"14\" height=\"8\" x=\"5\" y=\"2\" rx=\"2\"/><rect width=\"20\" height=\"8\" x=\"2\" y=\"14\" rx=\"2\"/><path d=\"M6 18h2\"/><path d=\"M12 18h6\"/>","pc chassis codespaces github"],"concierge-bell":["<path d=\"M3 20a1 1 0 0 1-1-1v-1a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1Z\"/><path d=\"M20 16a8 8 0 1 0-16 0\"/><path d=\"M12 4v4\"/><path d=\"M10 4h4\"/>","reception bell porter"],"cone":["<path d=\"m20.9 18.55-8-15.98a1 1 0 0 0-1.8 0l-8 15.98\"/><ellipse cx=\"12\" cy=\"19\" rx=\"9\" ry=\"3\"/>","conical triangle triangular geometry filter funnel hopper spotlight searchlight"],"construction":["<rect x=\"2\" y=\"6\" width=\"20\" height=\"8\" rx=\"1\"/><path d=\"M17 14v7\"/><path d=\"M7 14v7\"/><path d=\"M17 3v3\"/><path d=\"M7 3v3\"/><path d=\"M10 14 2.3 6.3\"/><path d=\"m14 6 7.7 7.7\"/><path d=\"m8 6 8 8\"/>","roadwork maintenance blockade barricade"],"contact":["<path d=\"M16 2v2\"/><path d=\"M7 22v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2\"/><path d=\"M8 2v2\"/><circle cx=\"12\" cy=\"11\" r=\"3\"/><rect x=\"3\" y=\"4\" width=\"18\" height=\"18\" rx=\"2\"/>","user person family friend acquaintance listing networking"],"contact-round":["<path d=\"M16 2v2\"/><path d=\"M17.915 22a6 6 0 0 0-12 0\"/><path d=\"M8 2v2\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><rect x=\"3\" y=\"4\" width=\"18\" height=\"18\" rx=\"2\"/>","user person family friend acquaintance listing networking"],"container":["<path d=\"M22 7.7c0-.6-.4-1.2-.8-1.5l-6.3-3.9a1.72 1.72 0 0 0-1.7 0l-10.3 6c-.5.2-.9.8-.9 1.4v6.6c0 .5.4 1.2.8 1.5l6.3 3.9a1.72 1.72 0 0 0 1.7 0l10.3-6c.5-.3.9-1 .9-1.5Z\"/><path d=\"M10 21.9V14L2.1 9.1\"/><path d=\"m10 14 11.9-6.9\"/><path d=\"M14 19.8v-8.1\"/><path d=\"M18 17.5V9.4\"/>","storage shipping freight supply chain docker environment devops code coding"],"contrast":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 18a6 6 0 0 0 0-12v12z\"/>","display accessibility"],"cookie":["<path d=\"M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5\"/><path d=\"M8.5 8.5v.01\"/><path d=\"M16 15.5v.01\"/><path d=\"M12 12v.01\"/><path d=\"M11 17v.01\"/><path d=\"M7 14v.01\"/>","biscuit privacy legal food"],"cooking-pot":["<path d=\"M2 12h20\"/><path d=\"M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8\"/><path d=\"m4 8 16-4\"/><path d=\"m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8\"/>","pod cooking recipe food kitchen chef restaurant dinner lunch breakfast meal eat"],"copy":["<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>","clone duplicate multiple"],"copy-check":["<path d=\"m12 15 2 2 4-4\"/><rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>","clone duplicate done multiple"],"copy-minus":["<line x1=\"12\" x2=\"18\" y1=\"15\" y2=\"15\"/><rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>","clone duplicate remove delete collapse subtract multiple -"],"copy-plus":["<line x1=\"15\" x2=\"15\" y1=\"12\" y2=\"18\"/><line x1=\"12\" x2=\"18\" y1=\"15\" y2=\"15\"/><rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>","clone duplicate add multiple expand +"],"copy-slash":["<line x1=\"12\" x2=\"18\" y1=\"18\" y2=\"12\"/><rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>","clone duplicate cancel ban no stop forbidden prohibited error multiple divide division split or /"],"copy-x":["<line x1=\"12\" x2=\"18\" y1=\"12\" y2=\"18\"/><line x1=\"12\" x2=\"18\" y1=\"18\" y2=\"12\"/><rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>","cancel close delete remove clear multiple multiply multiplication times"],"copyleft":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9.17 14.83a4 4 0 1 0 0-5.66\"/>","licence"],"copyright":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M14.83 14.83a4 4 0 1 1 0-5.66\"/>","licence license"],"corner-down-left":["<polyline points=\"9 10 4 15 9 20\"/><path d=\"M20 4v7a4 4 0 0 1-4 4H4\"/>","arrow return"],"corner-down-right":["<polyline points=\"15 10 20 15 15 20\"/><path d=\"M4 4v7a4 4 0 0 0 4 4h12\"/>","arrow indent tab"],"corner-left-down":["<polyline points=\"14 15 9 20 4 15\"/><path d=\"M20 4h-7a4 4 0 0 0-4 4v12\"/>","arrow"],"corner-left-up":["<polyline points=\"14 9 9 4 4 9\"/><path d=\"M20 20h-7a4 4 0 0 1-4-4V4\"/>","arrow"],"corner-right-down":["<polyline points=\"10 15 15 20 20 15\"/><path d=\"M4 4h7a4 4 0 0 1 4 4v12\"/>","arrow"],"corner-right-up":["<polyline points=\"10 9 15 4 20 9\"/><path d=\"M4 20h7a4 4 0 0 0 4-4V4\"/>","arrow"],"corner-up-left":["<polyline points=\"9 14 4 9 9 4\"/><path d=\"M20 20v-7a4 4 0 0 0-4-4H4\"/>","arrow"],"corner-up-right":["<polyline points=\"15 14 20 9 15 4\"/><path d=\"M4 20v-7a4 4 0 0 1 4-4h12\"/>","arrow"],"cpu":["<rect width=\"16\" height=\"16\" x=\"4\" y=\"4\" rx=\"2\"/><rect width=\"6\" height=\"6\" x=\"9\" y=\"9\" rx=\"1\"/><path d=\"M15 2v2\"/><path d=\"M15 20v2\"/><path d=\"M2 15h2\"/><path d=\"M2 9h2\"/><path d=\"M20 15h2\"/><path d=\"M20 9h2\"/><path d=\"M9 2v2\"/><path d=\"M9 20v2\"/>","processor cores technology computer chip circuit memory ram specs gigahertz ghz"],"creative-commons":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M10 9.3a2.8 2.8 0 0 0-3.5 1 3.1 3.1 0 0 0 0 3.4 2.7 2.7 0 0 0 3.5 1\"/><path d=\"M17 9.3a2.8 2.8 0 0 0-3.5 1 3.1 3.1 0 0 0 0 3.4 2.7 2.7 0 0 0 3.5 1\"/>","licence license"],"credit-card":["<rect width=\"20\" height=\"14\" x=\"2\" y=\"5\" rx=\"2\"/><line x1=\"2\" x2=\"22\" y1=\"10\" y2=\"10\"/>","bank purchase payment cc"],"croissant":["<path d=\"m4.6 13.11 5.79-3.21c1.89-1.05 4.79 1.78 3.71 3.71l-3.22 5.81C8.8 23.16.79 15.23 4.6 13.11Z\"/><path d=\"m10.5 9.5-1-2.29C9.2 6.48 8.8 6 8 6H4.5C2.79 6 2 6.5 2 8.5a7.71 7.71 0 0 0 2 4.83\"/><path d=\"M8 6c0-1.55.24-4-2-4-2 0-2.5 2.17-2.5 4\"/><path d=\"m14.5 13.5 2.29 1c.73.3 1.21.7 1.21 1.5v3.5c0 1.71-.5 2.5-2.5 2.5a7.71 7.71 0 0 1-4.83-2\"/><path d=\"M18 16c1.55 0 4-.24 4 2 0 2-2.17 2.5-4 2.5\"/>","bakery cooking food pastry"],"crop":["<path d=\"M6 2v14a2 2 0 0 0 2 2h14\"/><path d=\"M18 22V8a2 2 0 0 0-2-2H2\"/>","photo image"],"cross":["<path d=\"M4 9a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h4a1 1 0 0 1 1 1v4a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-4a1 1 0 0 1 1-1h4a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-4a1 1 0 0 1-1-1V4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4a1 1 0 0 1-1 1z\"/>","healthcare first aid"],"crosshair":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><line x1=\"22\" x2=\"18\" y1=\"12\" y2=\"12\"/><line x1=\"6\" x2=\"2\" y1=\"12\" y2=\"12\"/><line x1=\"12\" x2=\"12\" y1=\"6\" y2=\"2\"/><line x1=\"12\" x2=\"12\" y1=\"22\" y2=\"18\"/>","aim target"],"crown":["<path d=\"M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z\"/><path d=\"M5 21h14\"/>","diadem tiara circlet corona king ruler winner favourite"],"cuboid":["<path d=\"m21.12 6.4-6.05-4.06a2 2 0 0 0-2.17-.05L2.95 8.41a2 2 0 0 0-.95 1.7v5.82a2 2 0 0 0 .88 1.66l6.05 4.07a2 2 0 0 0 2.17.05l9.95-6.12a2 2 0 0 0 .95-1.7V8.06a2 2 0 0 0-.88-1.66Z\"/><path d=\"M10 22v-8L2.25 9.15\"/><path d=\"m10 14 11.77-6.87\"/>","brick block container storage geometry rectangular hexahedron"],"cup-soda":["<path d=\"m6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8\"/><path d=\"M5 8h14\"/><path d=\"M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0\"/><path d=\"m12 8 1-6h2\"/>","beverage cup drink soda straw water"],"currency":["<circle cx=\"12\" cy=\"12\" r=\"8\"/><line x1=\"3\" x2=\"6\" y1=\"3\" y2=\"6\"/><line x1=\"21\" x2=\"18\" y1=\"3\" y2=\"6\"/><line x1=\"3\" x2=\"6\" y1=\"21\" y2=\"18\"/><line x1=\"21\" x2=\"18\" y1=\"21\" y2=\"18\"/>","finance money"],"cylinder":["<ellipse cx=\"12\" cy=\"5\" rx=\"9\" ry=\"3\"/><path d=\"M3 5v14a9 3 0 0 0 18 0V5\"/>","shape elliptical geometry container storage tin pot"],"dam":["<path d=\"M11 11.31c1.17.56 1.54 1.69 3.5 1.69 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\"/><path d=\"M11.75 18c.35.5 1.45 1 2.75 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\"/><path d=\"M2 10h4\"/><path d=\"M2 14h4\"/><path d=\"M2 18h4\"/><path d=\"M2 6h4\"/><path d=\"M7 3a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1L10 4a1 1 0 0 0-1-1z\"/>","electricity energy water"],"database":["<ellipse cx=\"12\" cy=\"5\" rx=\"9\" ry=\"3\"/><path d=\"M3 5V19A9 3 0 0 0 21 19V5\"/><path d=\"M3 12A9 3 0 0 0 21 12\"/>","storage memory container tin pot bytes servers"],"database-backup":["<ellipse cx=\"12\" cy=\"5\" rx=\"9\" ry=\"3\"/><path d=\"M3 12a9 3 0 0 0 5 2.69\"/><path d=\"M21 9.3V5\"/><path d=\"M3 5v14a9 3 0 0 0 6.47 2.88\"/><path d=\"M12 12v4h4\"/><path d=\"M13 20a5 5 0 0 0 9-3 4.5 4.5 0 0 0-4.5-4.5c-1.33 0-2.54.54-3.41 1.41L12 16\"/>","storage memory bytes servers backup timemachine rotate arrow left"],"database-zap":["<ellipse cx=\"12\" cy=\"5\" rx=\"9\" ry=\"3\"/><path d=\"M3 5V19A9 3 0 0 0 15 21.84\"/><path d=\"M21 5V8\"/><path d=\"M21 12L18 17H22L19 22\"/><path d=\"M3 12A9 3 0 0 0 14.59 14.87\"/>","cache busting storage memory bytes servers power crash"],"delete":["<path d=\"M10 5a2 2 0 0 0-1.344.519l-6.328 5.74a1 1 0 0 0 0 1.481l6.328 5.741A2 2 0 0 0 10 19h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z\"/><path d=\"m12 9 6 6\"/><path d=\"m18 9-6 6\"/>","backspace remove"],"dessert":["<circle cx=\"12\" cy=\"4\" r=\"2\"/><path d=\"M10.2 3.2C5.5 4 2 8.1 2 13a2 2 0 0 0 4 0v-1a2 2 0 0 1 4 0v4a2 2 0 0 0 4 0v-4a2 2 0 0 1 4 0v1a2 2 0 0 0 4 0c0-4.9-3.5-9-8.2-9.8\"/><path d=\"M3.2 14.8a9 9 0 0 0 17.6 0\"/>","pudding christmas xmas custard iced bun icing fondant cake ice cream gelato sundae scoop dollop sugar food sweet"],"diameter":["<circle cx=\"19\" cy=\"19\" r=\"2\"/><circle cx=\"5\" cy=\"5\" r=\"2\"/><path d=\"M6.48 3.66a10 10 0 0 1 13.86 13.86\"/><path d=\"m6.41 6.41 11.18 11.18\"/><path d=\"M3.66 6.48a10 10 0 0 0 13.86 13.86\"/>","shape circle geometry trigonometry width height size calculate measure"],"diamond":["<path d=\"M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41l-7.59-7.59a2.41 2.41 0 0 0-3.41 0Z\"/>","square rectangle oblique rhombus shape suit playing cards"],"diamond-minus":["<path d=\"M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41L13.7 2.71a2.41 2.41 0 0 0-3.41 0z\"/><path d=\"M8 12h8\"/>","keyframe subtract remove decrease reduce calculator button keyboard line divider separator horizontal rule hr html markup markdown --- toolbar operator code coding minimum downgrade"],"diamond-percent":["<path d=\"M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41L13.7 2.71a2.41 2.41 0 0 0-3.41 0Z\"/><path d=\"M9.2 9.2h.01\"/><path d=\"m14.5 9.5-5 5\"/><path d=\"M14.7 14.8h.01\"/>","verified unverified sale discount offer marketing sticker price tag"],"diamond-plus":["<path d=\"M12 8v8\"/><path d=\"M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41L13.7 2.71a2.41 2.41 0 0 0-3.41 0z\"/><path d=\"M8 12h8\"/>","keyframe add new increase increment positive calculate toolbar crosshair aim target scope sight reticule maximum upgrade extra +"],"dice-1":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><path d=\"M12 12h.01\"/>","dice random tabletop 1 board game"],"dice-2":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><path d=\"M15 9h.01\"/><path d=\"M9 15h.01\"/>","dice random tabletop 2 board game"],"dice-3":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><path d=\"M16 8h.01\"/><path d=\"M12 12h.01\"/><path d=\"M8 16h.01\"/>","dice random tabletop 3 board game"],"dice-4":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><path d=\"M16 8h.01\"/><path d=\"M8 8h.01\"/><path d=\"M8 16h.01\"/><path d=\"M16 16h.01\"/>","dice random tabletop 4 board game"],"dice-5":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><path d=\"M16 8h.01\"/><path d=\"M8 8h.01\"/><path d=\"M8 16h.01\"/><path d=\"M16 16h.01\"/><path d=\"M12 12h.01\"/>","dice random tabletop 5 board game"],"dice-6":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><path d=\"M16 8h.01\"/><path d=\"M16 12h.01\"/><path d=\"M16 16h.01\"/><path d=\"M8 8h.01\"/><path d=\"M8 12h.01\"/><path d=\"M8 16h.01\"/>","dice random tabletop 6 board game"],"dices":["<rect width=\"12\" height=\"12\" x=\"2\" y=\"10\" rx=\"2\" ry=\"2\"/><path d=\"m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6\"/><path d=\"M6 18h.01\"/><path d=\"M10 14h.01\"/><path d=\"M15 6h.01\"/><path d=\"M18 9h.01\"/>","dice random tabletop board game"],"diff":["<path d=\"M12 3v14\"/><path d=\"M5 10h14\"/><path d=\"M5 21h14\"/>","patch difference compare plus minus plus-minus math"],"disc":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>","album music songs format cd dvd vinyl sleeve cover platinum compilation ep recording playback spin rotate rpm dj"],"disc-2":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 12h.01\"/>","album music vinyl record cd dvd format dj spin rotate rpm"],"disc-3":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M6 12c0-1.7.7-3.2 1.8-4.2\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"M18 12c0 1.7-.7 3.2-1.8 4.2\"/>","album music vinyl record cd dvd format dj spin rotate rpm"],"disc-album":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"5\"/><path d=\"M12 12h.01\"/>","album music songs format cd dvd vinyl sleeve cover platinum compilation ep recording playback spin rotate rpm dj"],"divide":["<circle cx=\"12\" cy=\"6\" r=\"1\"/><line x1=\"5\" x2=\"19\" y1=\"12\" y2=\"12\"/><circle cx=\"12\" cy=\"18\" r=\"1\"/>","calculate math division operator code \u00f7 /"],"dna":["<path d=\"m10 16 1.5 1.5\"/><path d=\"m14 8-1.5-1.5\"/><path d=\"M15 2c-1.798 1.998-2.518 3.995-2.807 5.993\"/><path d=\"m16.5 10.5 1 1\"/><path d=\"m17 6-2.891-2.891\"/><path d=\"M2 15c6.667-6 13.333 0 20-6\"/><path d=\"m20 9 .891.891\"/><path d=\"M3.109 14.109 4 15\"/><path d=\"m6.5 12.5 1 1\"/><path d=\"m7 18 2.891 2.891\"/><path d=\"M9 22c1.798-1.998 2.518-3.995 2.807-5.993\"/>","gene gmo helix heredity chromosome nucleic acid"],"dna-off":["<path d=\"M15 2c-1.35 1.5-2.092 3-2.5 4.5L14 8\"/><path d=\"m17 6-2.891-2.891\"/><path d=\"M2 15c3.333-3 6.667-3 10-3\"/><path d=\"m2 2 20 20\"/><path d=\"m20 9 .891.891\"/><path d=\"M22 9c-1.5 1.35-3 2.092-4.5 2.5l-1-1\"/><path d=\"M3.109 14.109 4 15\"/><path d=\"m6.5 12.5 1 1\"/><path d=\"m7 18 2.891 2.891\"/><path d=\"M9 22c1.35-1.5 2.092-3 2.5-4.5L10 16\"/>","gene gmo free helix heredity chromosome nucleic acid"],"dock":["<path d=\"M2 8h20\"/><rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"/><path d=\"M6 16h12\"/>","desktop applications launch home menu bar bottom line macos osx"],"dog":["<path d=\"M11.25 16.25h1.5L12 17z\"/><path d=\"M16 14v.5\"/><path d=\"M4.42 11.247A13.152 13.152 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444a11.702 11.702 0 0 0-.493-3.309\"/><path d=\"M8 14v.5\"/><path d=\"M8.5 8.5c-.384 1.05-1.083 2.028-2.344 2.5-1.931.722-3.576-.297-3.656-1-.113-.994 1.177-6.53 4-7 1.923-.321 3.651.845 3.651 2.235A7.497 7.497 0 0 1 14 5.277c0-1.39 1.844-2.598 3.767-2.277 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5\"/>","animal pet puppy hound canine"],"dollar-sign":["<line x1=\"12\" x2=\"12\" y1=\"2\" y2=\"22\"/><path d=\"M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6\"/>","currency money payment"],"donut":["<path d=\"M20.5 10a2.5 2.5 0 0 1-2.4-3H18a2.95 2.95 0 0 1-2.6-4.4 10 10 0 1 0 6.3 7.1c-.3.2-.8.3-1.2.3\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","doughnut sprinkles topping fast food junk food snack treat sweet sugar dessert hollow ring"],"door-closed":["<path d=\"M18 20V6a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v14\"/><path d=\"M2 20h20\"/><path d=\"M14 12v.01\"/>","entrance entry exit ingress egress gate gateway emergency exit"],"door-open":["<path d=\"M13 4h3a2 2 0 0 1 2 2v14\"/><path d=\"M2 20h3\"/><path d=\"M13 20h9\"/><path d=\"M10 12v.01\"/><path d=\"M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z\"/>","entrance entry exit ingress egress gate gateway emergency exit"],"dot":["<circle cx=\"12.1\" cy=\"12.1\" r=\"1\"/>","interpunct interpoint middot step punctuation period full stop end finish final characters font typography type center ."],"download":["<path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><polyline points=\"7 10 12 15 17 10\"/><line x1=\"12\" x2=\"12\" y1=\"15\" y2=\"3\"/>","import export save"],"drafting-compass":["<path d=\"m12.99 6.74 1.93 3.44\"/><path d=\"M19.136 12a10 10 0 0 1-14.271 0\"/><path d=\"m21 21-2.16-3.84\"/><path d=\"m3 21 8.02-14.26\"/><circle cx=\"12\" cy=\"5\" r=\"2\"/>","geometry trigonometry radius diameter circumference calculate measure arc curve draw sketch"],"drama":["<path d=\"M10 11h.01\"/><path d=\"M14 6h.01\"/><path d=\"M18 6h.01\"/><path d=\"M6.5 13.1h.01\"/><path d=\"M22 5c0 9-4 12-6 12s-6-3-6-12c0-2 2-3 6-3s6 1 6 3\"/><path d=\"M17.4 9.9c-.8.8-2 .8-2.8 0\"/><path d=\"M10.1 7.1C9 7.2 7.7 7.7 6 8.6c-3.5 2-4.7 3.9-3.7 5.6 4.5 7.8 9.5 8.4 11.2 7.4.9-.5 1.9-2.1 1.9-4.7\"/><path d=\"M9.1 16.5c.3-1.1 1.4-1.7 2.4-1.4\"/>","drama masks theater theatre entertainment show"],"dribbble":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M19.13 5.09C15.22 9.14 10 10.44 2.25 10.94\"/><path d=\"M21.75 12.84c-6.62-1.41-12.14 1-16.38 6.32\"/><path d=\"M8.56 2.75c4.37 6 6 9.42 8 17.72\"/>","design social"],"drill":["<path d=\"M10 18a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H5a3 3 0 0 1-3-3 1 1 0 0 1 1-1z\"/><path d=\"M13 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1l-.81 3.242a1 1 0 0 1-.97.758H8\"/><path d=\"M14 4h3a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-3\"/><path d=\"M18 6h4\"/><path d=\"m5 10-2 8\"/><path d=\"m7 18 2-8\"/>","power bit head hole diy toolbox build construction"],"droplet":["<path d=\"M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z\"/>","water weather liquid fluid wet moisture damp bead globule"],"droplet-off":["<path d=\"M18.715 13.186C18.29 11.858 17.384 10.607 16 9.5c-2-1.6-3.5-4-4-6.5a10.7 10.7 0 0 1-.884 2.586\"/><path d=\"m2 2 20 20\"/><path d=\"M8.795 8.797A11 11 0 0 1 8 9.5C6 11.1 5 13 5 15a7 7 0 0 0 13.222 3.208\"/>","water weather liquid fluid wet moisture damp bead globule"],"droplets":["<path d=\"M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z\"/><path d=\"M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97\"/>","water weather liquid fluid wet moisture damp bead globule"],"drum":["<path d=\"m2 2 8 8\"/><path d=\"m22 2-8 8\"/><ellipse cx=\"12\" cy=\"9\" rx=\"10\" ry=\"5\"/><path d=\"M7 13.4v7.9\"/><path d=\"M12 14v8\"/><path d=\"M17 13.4v7.9\"/><path d=\"M2 9v8a10 5 0 0 0 20 0V9\"/>","drummer kit sticks instrument beat bang bass backing track band play performance concert march music audio sound noise loud"],"drumstick":["<path d=\"M15.4 15.63a7.875 6 135 1 1 6.23-6.23 4.5 3.43 135 0 0-6.23 6.23\"/><path d=\"m8.29 12.71-2.6 2.6a2.5 2.5 0 1 0-1.65 4.65A2.5 2.5 0 1 0 8.7 18.3l2.59-2.59\"/>","food chicken meat"],"dumbbell":["<path d=\"M14.4 14.4 9.6 9.6\"/><path d=\"M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z\"/><path d=\"m21.5 21.5-1.4-1.4\"/><path d=\"M3.9 3.9 2.5 2.5\"/><path d=\"M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z\"/>","barbell weight workout gym"],"ear":["<path d=\"M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0\"/><path d=\"M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4\"/>","hearing noise audio accessibility"],"ear-off":["<path d=\"M6 18.5a3.5 3.5 0 1 0 7 0c0-1.57.92-2.52 2.04-3.46\"/><path d=\"M6 8.5c0-.75.13-1.47.36-2.14\"/><path d=\"M8.8 3.15A6.5 6.5 0 0 1 19 8.5c0 1.63-.44 2.81-1.09 3.76\"/><path d=\"M12.5 6A2.5 2.5 0 0 1 15 8.5M10 13a2 2 0 0 0 1.82-1.18\"/><line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\"/>","hearing hard of hearing hearing loss deafness noise silence audio accessibility"],"earth":["<path d=\"M21.54 15H17a2 2 0 0 0-2 2v4.54\"/><path d=\"M7 3.34V5a3 3 0 0 0 3 3a2 2 0 0 1 2 2c0 1.1.9 2 2 2a2 2 0 0 0 2-2c0-1.1.9-2 2-2h3.17\"/><path d=\"M11 21.95V18a2 2 0 0 0-2-2a2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>","world browser language translate globe"],"earth-lock":["<path d=\"M7 3.34V5a3 3 0 0 0 3 3\"/><path d=\"M11 21.95V18a2 2 0 0 0-2-2 2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05\"/><path d=\"M21.54 15H17a2 2 0 0 0-2 2v4.54\"/><path d=\"M12 2a10 10 0 1 0 9.54 13\"/><path d=\"M20 6V4a2 2 0 1 0-4 0v2\"/><rect width=\"8\" height=\"5\" x=\"14\" y=\"6\" rx=\"1\"/>","vpn private privacy network world browser security encryption protection connection"],"eclipse":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 2a7 7 0 1 0 10 10\"/>","lunar solar crescent moon sun earth day night planet space mode dark light toggle switch color css styles display accessibility contrast brightness blend shade"],"egg":["<path d=\"M12 22c6.23-.05 7.87-5.57 7.5-10-.36-4.34-3.95-9.96-7.5-10-3.55.04-7.14 5.66-7.5 10-.37 4.43 1.27 9.95 7.5 10z\"/>","bird chicken nest hatch shell incubate soft boiled hard breakfast brunch morning easter"],"egg-fried":["<circle cx=\"11.5\" cy=\"12.5\" r=\"3.5\"/><path d=\"M3 8c0-3.5 2.5-6 6.5-6 5 0 4.83 3 7.5 5s5 2 5 6c0 4.5-2.5 6.5-7 6.5-2.5 0-2.5 2.5-6 2.5s-7-2-7-5.5c0-3 1.5-3 1.5-5C3.5 10 3 9 3 8Z\"/>","food breakfast"],"egg-off":["<path d=\"M6.399 6.399C5.362 8.157 4.65 10.189 4.5 12c-.37 4.43 1.27 9.95 7.5 10 3.256-.026 5.259-1.547 6.375-3.625\"/><path d=\"M19.532 13.875A14.07 14.07 0 0 0 19.5 12c-.36-4.34-3.95-9.96-7.5-10-1.04.012-2.082.502-3.046 1.297\"/><line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\"/>","egg free vegan hatched bad egg"],"ellipsis":["<circle cx=\"12\" cy=\"12\" r=\"1\"/><circle cx=\"19\" cy=\"12\" r=\"1\"/><circle cx=\"5\" cy=\"12\" r=\"1\"/>","et cetera etc loader loading progress pending throbber menu options operator code coding spread rest more further extra overflow dots \u2026 ..."],"ellipsis-vertical":["<circle cx=\"12\" cy=\"12\" r=\"1\"/><circle cx=\"12\" cy=\"5\" r=\"1\"/><circle cx=\"12\" cy=\"19\" r=\"1\"/>","menu options spread more further extra overflow dots \u2026 ..."],"equal":["<line x1=\"5\" x2=\"19\" y1=\"9\" y2=\"9\"/><line x1=\"5\" x2=\"19\" y1=\"15\" y2=\"15\"/>","calculate math operator assignment code ="],"equal-approximately":["<path d=\"M5 15a6.5 6.5 0 0 1 7 0 6.5 6.5 0 0 0 7 0\"/><path d=\"M5 9a6.5 6.5 0 0 1 7 0 6.5 6.5 0 0 0 7 0\"/>","about calculate math operater"],"equal-not":["<line x1=\"5\" x2=\"19\" y1=\"9\" y2=\"9\"/><line x1=\"5\" x2=\"19\" y1=\"15\" y2=\"15\"/><line x1=\"19\" x2=\"5\" y1=\"5\" y2=\"19\"/>","calculate off math operator code \u2260"],"eraser":["<path d=\"m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21\"/><path d=\"M22 21H7\"/><path d=\"m5 11 9 9\"/>","pencil drawing undo delete clear"],"ethernet-port":["<path d=\"m15 20 3-3h2a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2l3 3z\"/><path d=\"M6 8v1\"/><path d=\"M10 8v1\"/><path d=\"M14 8v1\"/><path d=\"M18 8v1\"/>","internet network connection cable lan port router switch hub modem web online networking communication socket plug slot controller connector interface console signal data input"],"euro":["<path d=\"M4 10h12\"/><path d=\"M4 14h9\"/><path d=\"M19 6a7.7 7.7 0 0 0-5.2-2A7.9 7.9 0 0 0 6 12c0 4.4 3.5 8 7.8 8 2 0 3.8-.8 5.2-2\"/>","currency money payment"],"expand":["<path d=\"m21 21-6-6m6 6v-4.8m0 4.8h-4.8\"/><path d=\"M3 16.2V21m0 0h4.8M3 21l6-6\"/><path d=\"M21 7.8V3m0 0h-4.8M21 3l-6 6\"/><path d=\"M3 7.8V3m0 0h4.8M3 3l6 6\"/>","scale fullscreen"],"external-link":["<path d=\"M15 3h6v6\"/><path d=\"M10 14 21 3\"/><path d=\"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6\"/>","outbound open share"],"eye":["<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","view watch see show expose reveal display visible visibility vision preview read"],"eye-closed":["<path d=\"m15 18-.722-3.25\"/><path d=\"M2 8a10.645 10.645 0 0 0 20 0\"/><path d=\"m20 15-1.726-2.05\"/><path d=\"m4 15 1.726-2.05\"/><path d=\"m9 18 .722-3.25\"/>","view watch see hide conceal mask hidden visibility vision"],"eye-off":["<path d=\"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49\"/><path d=\"M14.084 14.158a3 3 0 0 1-4.242-4.242\"/><path d=\"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143\"/><path d=\"m2 2 20 20\"/>","view watch see hide conceal mask hidden visibility vision"],"facebook":["<path d=\"M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z\"/>","logo social"],"factory":["<path d=\"M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z\"/><path d=\"M17 18h1\"/><path d=\"M12 18h1\"/><path d=\"M7 18h1\"/>","building business energy industry manufacture sector"],"fan":["<path d=\"M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618l1.45-5.412Z\"/><path d=\"M12 12v.01\"/>","air cooler ventilation ventilator blower"],"fast-forward":["<polygon points=\"13 19 22 12 13 5 13 19\"/><polygon points=\"2 19 11 12 2 5 2 19\"/>","music"],"feather":["<path d=\"M12.67 19a2 2 0 0 0 1.416-.588l6.154-6.172a6 6 0 0 0-8.49-8.49L5.586 9.914A2 2 0 0 0 5 11.328V18a1 1 0 0 0 1 1z\"/><path d=\"M16 8 2 22\"/><path d=\"M17.5 15H9\"/>","logo"],"fence":["<path d=\"M4 3 2 5v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z\"/><path d=\"M6 8h4\"/><path d=\"M6 18h4\"/><path d=\"m12 3-2 2v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z\"/><path d=\"M14 8h4\"/><path d=\"M14 18h4\"/><path d=\"m20 3-2 2v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z\"/>","picket panels woodwork diy materials suburban garden property territory"],"ferris-wheel":["<circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"M12 2v4\"/><path d=\"m6.8 15-3.5 2\"/><path d=\"m20.7 7-3.5 2\"/><path d=\"M6.8 9 3.3 7\"/><path d=\"m20.7 17-3.5-2\"/><path d=\"m9 22 3-8 3 8\"/><path d=\"M8 22h8\"/><path d=\"M18 18.7a9 9 0 1 0-12 0\"/>","big wheel daisy wheel observation attraction entertainment amusement park theme park funfair"],"figma":["<path d=\"M5 5.5A3.5 3.5 0 0 1 8.5 2H12v7H8.5A3.5 3.5 0 0 1 5 5.5z\"/><path d=\"M12 2h3.5a3.5 3.5 0 1 1 0 7H12V2z\"/><path d=\"M12 12.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0z\"/><path d=\"M5 19.5A3.5 3.5 0 0 1 8.5 16H12v3.5a3.5 3.5 0 1 1-7 0z\"/><path d=\"M5 12.5A3.5 3.5 0 0 1 8.5 9H12v7H8.5A3.5 3.5 0 0 1 5 12.5z\"/>","logo design tool"],"file":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/>","document"],"file-archive":["<path d=\"M10 12v-1\"/><path d=\"M10 18v-2\"/><path d=\"M10 7V6\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M15.5 22H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v16a2 2 0 0 0 .274 1.01\"/><circle cx=\"10\" cy=\"20\" r=\"2\"/>","zip package archive"],"file-audio":["<path d=\"M17.5 22h.5a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M2 19a2 2 0 1 1 4 0v1a2 2 0 1 1-4 0v-4a6 6 0 0 1 12 0v4a2 2 0 1 1-4 0v-1a2 2 0 1 1 4 0\"/>","music audio sound headphones"],"file-audio-2":["<path d=\"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v2\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><circle cx=\"3\" cy=\"17\" r=\"1\"/><path d=\"M2 17v-3a4 4 0 0 1 8 0v3\"/><circle cx=\"9\" cy=\"17\" r=\"1\"/>","music audio sound headphones"],"file-axis-3d":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"m8 18 4-4\"/><path d=\"M8 10v8h8\"/>","model 3d axis coordinates"],"file-badge":["<path d=\"M12 22h6a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M5 17a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z\"/><path d=\"M7 16.5 8 22l-3-1-3 1 1-5.5\"/>","award achievement badge rosette prize winner"],"file-badge-2":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"m14 12.5 1 5.5-3-1-3 1 1-5.5\"/>","award achievement badge rosette prize winner"],"file-box":["<path d=\"M14.5 22H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M3 13.1a2 2 0 0 0-1 1.76v3.24a2 2 0 0 0 .97 1.78L6 21.7a2 2 0 0 0 2.03.01L11 19.9a2 2 0 0 0 1-1.76V14.9a2 2 0 0 0-.97-1.78L8 11.3a2 2 0 0 0-2.03-.01Z\"/><path d=\"M7 17v5\"/><path d=\"M11.7 14.2 7 17l-4.7-2.8\"/>","box package model"],"file-chart-column":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M8 18v-1\"/><path d=\"M12 18v-6\"/><path d=\"M16 18v-3\"/>","statistics analytics diagram graph presentation"],"file-chart-column-increasing":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M8 18v-2\"/><path d=\"M12 18v-4\"/><path d=\"M16 18v-6\"/>","statistics analytics diagram graph presentation trending up"],"file-chart-line":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"m16 13-3.5 3.5-2-2L8 17\"/>","statistics analytics diagram graph presentation"],"file-chart-pie":["<path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M16 22h2a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3.5\"/><path d=\"M4.017 11.512a6 6 0 1 0 8.466 8.475\"/><path d=\"M9 16a1 1 0 0 1-1-1v-4c0-.552.45-1.008.995-.917a6 6 0 0 1 4.922 4.922c.091.544-.365.995-.917.995z\"/>","statistics analytics diagram graph presentation"],"file-check":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"m9 15 2 2 4-4\"/>","done document todo tick complete task"],"file-check-2":["<path d=\"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"m3 15 2 2 4-4\"/>","done document todo tick complete task"],"file-clock":["<path d=\"M16 22h2a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><circle cx=\"8\" cy=\"16\" r=\"6\"/><path d=\"M9.5 17.5 8 16.25V14\"/>","history log clock"],"file-code":["<path d=\"M10 12.5 8 15l2 2.5\"/><path d=\"m14 12.5 2 2.5-2 2.5\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z\"/>","script document gist html xml property list plist"],"file-code-2":["<path d=\"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"m5 12-3 3 3 3\"/><path d=\"m9 18 3-3-3-3\"/>","script document html xml property list plist"],"file-cog":["<path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"m3.2 12.9-.9-.4\"/><path d=\"m3.2 15.1-.9.4\"/><path d=\"M4.677 21.5a2 2 0 0 0 1.313.5H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v2.5\"/><path d=\"m4.9 11.2-.4-.9\"/><path d=\"m4.9 16.8-.4.9\"/><path d=\"m7.5 10.3-.4.9\"/><path d=\"m7.5 17.7-.4-.9\"/><path d=\"m9.7 12.5-.9.4\"/><path d=\"m9.7 15.5-.9-.4\"/><circle cx=\"6\" cy=\"14\" r=\"3\"/>","executable settings cog edit gear"],"file-diff":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M9 10h6\"/><path d=\"M12 13V7\"/><path d=\"M9 17h6\"/>","diff patch"],"file-digit":["<path d=\"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><rect width=\"4\" height=\"6\" x=\"2\" y=\"12\" rx=\"2\"/><path d=\"M10 12h2v6\"/><path d=\"M10 18h4\"/>","number document"],"file-down":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M12 18v-6\"/><path d=\"m9 15 3 3 3-3\"/>","download import export"],"file-heart":["<path d=\"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v2\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10.29 10.7a2.43 2.43 0 0 0-2.66-.52c-.29.12-.56.3-.78.53l-.35.34-.35-.34a2.43 2.43 0 0 0-2.65-.53c-.3.12-.56.3-.79.53-.95.94-1 2.53.2 3.74L6.5 18l3.6-3.55c1.2-1.21 1.14-2.8.19-3.74Z\"/>","heart favourite bookmark quick link"],"file-image":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><circle cx=\"10\" cy=\"12\" r=\"2\"/><path d=\"m20 17-1.296-1.296a2.41 2.41 0 0 0-3.408 0L9 22\"/>","image graphics photo picture"],"file-input":["<path d=\"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M2 15h10\"/><path d=\"m9 18 3-3-3-3\"/>","document"],"file-json":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 12a1 1 0 0 0-1 1v1a1 1 0 0 1-1 1 1 1 0 0 1 1 1v1a1 1 0 0 0 1 1\"/><path d=\"M14 18a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1 1 1 0 0 1-1-1v-1a1 1 0 0 0-1-1\"/>","code json curly braces curly brackets"],"file-json-2":["<path d=\"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M4 12a1 1 0 0 0-1 1v1a1 1 0 0 1-1 1 1 1 0 0 1 1 1v1a1 1 0 0 0 1 1\"/><path d=\"M8 18a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1 1 1 0 0 1-1-1v-1a1 1 0 0 0-1-1\"/>","code json curly braces curly brackets"],"file-key":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><circle cx=\"10\" cy=\"16\" r=\"2\"/><path d=\"m16 10-4.5 4.5\"/><path d=\"m15 11 1 1\"/>","key private public security"],"file-key-2":["<path d=\"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v6\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><circle cx=\"4\" cy=\"16\" r=\"2\"/><path d=\"m10 10-4.5 4.5\"/><path d=\"m9 11 1 1\"/>","key private public security"],"file-lock":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><rect width=\"8\" height=\"6\" x=\"8\" y=\"12\" rx=\"1\"/><path d=\"M10 12v-2a2 2 0 1 1 4 0v2\"/>","lock password security"],"file-lock-2":["<path d=\"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v1\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><rect width=\"8\" height=\"5\" x=\"2\" y=\"13\" rx=\"1\"/><path d=\"M8 13v-2a2 2 0 1 0-4 0v2\"/>","lock password security"],"file-minus":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M9 15h6\"/>","delete remove erase document"],"file-minus-2":["<path d=\"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M3 15h6\"/>","document"],"file-music":["<path d=\"M10.5 22H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v8.4\"/><path d=\"M8 18v-7.7L16 9v7\"/><circle cx=\"14\" cy=\"16\" r=\"2\"/><circle cx=\"6\" cy=\"18\" r=\"2\"/>","audio sound noise track digital recording playback piano keyboard keys notes chord midi octave"],"file-output":["<path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M4 7V4a2 2 0 0 1 2-2 2 2 0 0 0-2 2\"/><path d=\"M4.063 20.999a2 2 0 0 0 2 1L18 22a2 2 0 0 0 2-2V7l-5-5H6\"/><path d=\"m5 11-3 3\"/><path d=\"m5 17-3-3h10\"/>","document"],"file-pen":["<path d=\"M12.5 22H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v9.5\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M13.378 15.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/>","signature"],"file-pen-line":["<path d=\"m18 5-2.414-2.414A2 2 0 0 0 14.172 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2\"/><path d=\"M21.378 12.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/><path d=\"M8 18h1\"/>","edit"],"file-plus":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M9 15h6\"/><path d=\"M12 18v-6\"/>","add create new document"],"file-plus-2":["<path d=\"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M3 15h6\"/><path d=\"M6 12v6\"/>","add create new document"],"file-question":["<path d=\"M12 17h.01\"/><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z\"/><path d=\"M9.1 9a3 3 0 0 1 5.82 1c0 2-3 3-3 3\"/>","readme help question"],"file-scan":["<path d=\"M20 10V7l-5-5H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h4\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M16 14a2 2 0 0 0-2 2\"/><path d=\"M20 14a2 2 0 0 1 2 2\"/><path d=\"M20 22a2 2 0 0 0 2-2\"/><path d=\"M16 22a2 2 0 0 1-2-2\"/>","scan code qr-code"],"file-search":["<path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M4.268 21a2 2 0 0 0 1.727 1H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3\"/><path d=\"m9 18-1.5-1.5\"/><circle cx=\"5\" cy=\"14\" r=\"3\"/>","lost document find browser"],"file-search-2":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><circle cx=\"11.5\" cy=\"14.5\" r=\"2.5\"/><path d=\"M13.3 16.3 15 18\"/>","lost document find browser"],"file-sliders":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M8 12h8\"/><path d=\"M10 11v2\"/><path d=\"M8 17h8\"/><path d=\"M14 16v2\"/>","cogged gear mechanical machinery configuration controls preferences settings system admin edit executable"],"file-spreadsheet":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M8 13h2\"/><path d=\"M14 13h2\"/><path d=\"M8 17h2\"/><path d=\"M14 17h2\"/>","spreadsheet sheet table"],"file-stack":["<path d=\"M21 7h-3a2 2 0 0 1-2-2V2\"/><path d=\"M21 6v6.5c0 .8-.7 1.5-1.5 1.5h-7c-.8 0-1.5-.7-1.5-1.5v-9c0-.8.7-1.5 1.5-1.5H17Z\"/><path d=\"M7 8v8.8c0 .3.2.6.4.8.2.2.5.4.8.4H15\"/><path d=\"M3 12v8.8c0 .3.2.6.4.8.2.2.5.4.8.4H11\"/>","versions multiple copy documents revisions version control history"],"file-symlink":["<path d=\"m10 18 3-3-3-3\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M4 11V4a2 2 0 0 1 2-2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h7\"/>","symlink symbolic link"],"file-terminal":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"m8 16 2-2-2-2\"/><path d=\"M12 18h4\"/>","terminal bash script executable"],"file-text":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/>","data txt pdf document"],"file-type":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M9 13v-1h6v1\"/><path d=\"M12 12v6\"/><path d=\"M11 18h2\"/>","font text typography type"],"file-type-2":["<path d=\"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M2 13v-1h6v1\"/><path d=\"M5 12v6\"/><path d=\"M4 18h2\"/>","font text typography type"],"file-up":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M12 12v6\"/><path d=\"m15 15-3-3-3 3\"/>","upload import export"],"file-user":["<path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M15 18a3 3 0 1 0-6 0\"/><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z\"/><circle cx=\"12\" cy=\"13\" r=\"2\"/>","person personal information people listing networking document contact cover letter resume cv curriculum vitae application form"],"file-video":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"m10 11 5 3-5 3v-6Z\"/>","movie video film"],"file-video-2":["<path d=\"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><rect width=\"8\" height=\"6\" x=\"2\" y=\"12\" rx=\"1\"/><path d=\"m10 15.5 4 2.5v-6l-4 2.5\"/>","movie video film"],"file-volume":["<path d=\"M11 11a5 5 0 0 1 0 6\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M4 6.765V4a2 2 0 0 1 2-2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-.93-.23\"/><path d=\"M7 10.51a.5.5 0 0 0-.826-.38l-1.893 1.628A1 1 0 0 1 3.63 12H2.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h1.129a1 1 0 0 1 .652.242l1.893 1.63a.5.5 0 0 0 .826-.38z\"/>","audio music volume"],"file-volume-2":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"M8 15h.01\"/><path d=\"M11.5 13.5a2.5 2.5 0 0 1 0 3\"/><path d=\"M15 12a5 5 0 0 1 0 6\"/>","audio music volume"],"file-warning":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/>","hidden warning alert danger protected exclamation mark"],"file-x":["<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"m14.5 12.5-5 5\"/><path d=\"m9.5 12.5 5 5\"/>","lost delete remove document"],"file-x-2":["<path d=\"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4\"/><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"/><path d=\"m8 12.5-5 5\"/><path d=\"m3 12.5 5 5\"/>","lost delete remove document"],"files":["<path d=\"M20 7h-3a2 2 0 0 1-2-2V2\"/><path d=\"M9 18a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7l4 4v10a2 2 0 0 1-2 2Z\"/><path d=\"M3 7.6v12.8A1.6 1.6 0 0 0 4.6 22h9.8\"/>","multiple copy documents"],"film":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M7 3v18\"/><path d=\"M3 7.5h4\"/><path d=\"M3 12h18\"/><path d=\"M3 16.5h4\"/><path d=\"M17 3v18\"/><path d=\"M17 7.5h4\"/><path d=\"M17 16.5h4\"/>","movie video reel camera cinema entertainment"],"filter":["<polygon points=\"22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3\"/>","funnel hopper"],"filter-x":["<path d=\"M13.013 3H2l8 9.46V19l4 2v-8.54l.9-1.055\"/><path d=\"m22 3-5 5\"/><path d=\"m17 3 5 5\"/>","funnel hopper"],"fingerprint":["<path d=\"M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4\"/><path d=\"M14 13.12c0 2.38 0 6.38-1 8.88\"/><path d=\"M17.29 21.02c.12-.6.43-2.3.5-3.02\"/><path d=\"M2 12a10 10 0 0 1 18-6\"/><path d=\"M2 16h.01\"/><path d=\"M21.8 16c.2-2 .131-5.354 0-6\"/><path d=\"M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2\"/><path d=\"M8.65 22c.21-.66.45-1.32.57-2\"/><path d=\"M9 6.8a6 6 0 0 1 9 5.2v2\"/>","2fa authentication biometric identity security"],"fire-extinguisher":["<path d=\"M15 6.5V3a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3.5\"/><path d=\"M9 18h8\"/><path d=\"M18 3h-3\"/><path d=\"M11 3a6 6 0 0 0-6 6v11\"/><path d=\"M5 13h4\"/><path d=\"M17 10a4 4 0 0 0-8 0v10a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2Z\"/>","flames smoke foam water spray hose firefighter fireman department brigade station emergency suppress compressed tank cylinder safety equipment amenities"],"fish":["<path d=\"M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z\"/><path d=\"M18 12v.5\"/><path d=\"M16 17.93a9.77 9.77 0 0 1 0-11.86\"/><path d=\"M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33\"/><path d=\"M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4\"/><path d=\"m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98\"/>","dish restaurant course meal seafood pet sea marine"],"fish-off":["<path d=\"M18 12.47v.03m0-.5v.47m-.475 5.056A6.744 6.744 0 0 1 15 18c-3.56 0-7.56-2.53-8.5-6 .348-1.28 1.114-2.433 2.121-3.38m3.444-2.088A8.802 8.802 0 0 1 15 6c3.56 0 6.06 2.54 7 6-.309 1.14-.786 2.177-1.413 3.058\"/><path d=\"M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33m7.48-4.372A9.77 9.77 0 0 1 16 6.07m0 11.86a9.77 9.77 0 0 1-1.728-3.618\"/><path d=\"m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98M8.53 3h5.27a2 2 0 0 1 1.98 1.67l.23 1.4M2 2l20 20\"/>","food dish restaurant course meal seafood animal pet sea marine allergy intolerance diet"],"fish-symbol":["<path d=\"M2 16s9-15 20-4C11 23 2 8 2 8\"/>","dish restaurant course meal seafood pet sea marine"],"flag":["<path d=\"M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z\"/><line x1=\"4\" x2=\"4\" y1=\"22\" y2=\"15\"/>","report"],"flag-off":["<path d=\"M8 2c3 0 5 2 8 2s4-1 4-1v11\"/><path d=\"M4 22V4\"/><path d=\"M4 15s1-1 4-1 5 2 8 2\"/><line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\"/>","unflag"],"flag-triangle-left":["<path d=\"M17 22V2L7 7l10 5\"/>","report timeline"],"flag-triangle-right":["<path d=\"M7 22V2l10 5-10 5\"/>","report timeline"],"flame":["<path d=\"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z\"/>","fire lit burning spark embers smoke firefighter fireman department brigade station emergency"],"flame-kindling":["<path d=\"M12 2c1 3 2.5 3.5 3.5 4.5A5 5 0 0 1 17 10a5 5 0 1 1-10 0c0-.3 0-.6.1-.9a2 2 0 1 0 3.3-2C8 4.5 11 2 12 2Z\"/><path d=\"m5 22 14-4\"/><path d=\"m5 18 14 4\"/>","campfire camping wilderness outdoors lit warmth wood twigs sticks"],"flashlight":["<path d=\"M18 6c0 2-2 2-2 4v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V10c0-2-2-2-2-4V2h12z\"/><line x1=\"6\" x2=\"18\" y1=\"6\" y2=\"6\"/><line x1=\"12\" x2=\"12\" y1=\"12\" y2=\"12\"/>","torch"],"flashlight-off":["<path d=\"M16 16v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V10c0-2-2-2-2-4\"/><path d=\"M7 2h11v4c0 2-2 2-2 4v1\"/><line x1=\"11\" x2=\"18\" y1=\"6\" y2=\"6\"/><line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\"/>","torch"],"flask-conical":["<path d=\"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2\"/><path d=\"M6.453 15h11.094\"/><path d=\"M8.5 2h7\"/>","beaker erlenmeyer lab chemistry experiment test"],"flask-conical-off":["<path d=\"M10 2v2.343\"/><path d=\"M14 2v6.343\"/><path d=\"m2 2 20 20\"/><path d=\"M20 20a2 2 0 0 1-2 2H6a2 2 0 0 1-1.755-2.96l5.227-9.563\"/><path d=\"M6.453 15H15\"/><path d=\"M8.5 2h7\"/>","beaker erlenmeyer non toxic lab chemistry experiment test"],"flask-round":["<path d=\"M10 2v6.292a7 7 0 1 0 4 0V2\"/><path d=\"M5 15h14\"/><path d=\"M8.5 2h7\"/>","beaker lab chemistry experiment test"],"flip-horizontal":["<path d=\"M8 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h3\"/><path d=\"M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3\"/><path d=\"M12 20v2\"/><path d=\"M12 14v2\"/><path d=\"M12 8v2\"/><path d=\"M12 2v2\"/>","reflect mirror alignment dashed"],"flip-horizontal-2":["<path d=\"m3 7 5 5-5 5V7\"/><path d=\"m21 7-5 5 5 5V7\"/><path d=\"M12 20v2\"/><path d=\"M12 14v2\"/><path d=\"M12 8v2\"/><path d=\"M12 2v2\"/>","reflect mirror alignment dashed"],"flip-vertical":["<path d=\"M21 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v3\"/><path d=\"M21 16v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3\"/><path d=\"M4 12H2\"/><path d=\"M10 12H8\"/><path d=\"M16 12h-2\"/><path d=\"M22 12h-2\"/>","reflect mirror alignment dashed"],"flip-vertical-2":["<path d=\"m17 3-5 5-5-5h10\"/><path d=\"m17 21-5-5-5 5h10\"/><path d=\"M4 12H2\"/><path d=\"M10 12H8\"/><path d=\"M16 12h-2\"/><path d=\"M22 12h-2\"/>","reflect mirror alignment dashed"],"flower":["<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5\"/><path d=\"M12 7.5V9\"/><path d=\"M7.5 12H9\"/><path d=\"M16.5 12H15\"/><path d=\"M12 16.5V15\"/><path d=\"m8 8 1.88 1.88\"/><path d=\"M14.12 9.88 16 8\"/><path d=\"m8 16 1.88-1.88\"/><path d=\"M14.12 14.12 16 16\"/>","sustainability nature plant spring"],"flower-2":["<path d=\"M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1\"/><circle cx=\"12\" cy=\"8\" r=\"2\"/><path d=\"M12 10v12\"/><path d=\"M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5Z\"/><path d=\"M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z\"/>","sustainability nature plant"],"focus":["<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/>","camera lens photo dashed"],"fold-horizontal":["<path d=\"M2 12h6\"/><path d=\"M22 12h-6\"/><path d=\"M12 2v2\"/><path d=\"M12 8v2\"/><path d=\"M12 14v2\"/><path d=\"M12 20v2\"/><path d=\"m19 9-3 3 3 3\"/><path d=\"m5 15 3-3-3-3\"/>","arrow collapse fold vertical dashed"],"fold-vertical":["<path d=\"M12 22v-6\"/><path d=\"M12 8V2\"/><path d=\"M4 12H2\"/><path d=\"M10 12H8\"/><path d=\"M16 12h-2\"/><path d=\"M22 12h-2\"/><path d=\"m15 19-3-3-3 3\"/><path d=\"m15 5-3 3-3-3\"/>","arrow collapse fold vertical dashed"],"folder":["<path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\"/>","directory"],"folder-archive":["<circle cx=\"15\" cy=\"19\" r=\"2\"/><path d=\"M20.9 19.8A2 2 0 0 0 22 18V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h5.1\"/><path d=\"M15 11v-1\"/><path d=\"M15 17v-2\"/>","archive zip package"],"folder-check":["<path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\"/><path d=\"m9 13 2 2 4-4\"/>","done directory todo tick complete task"],"folder-clock":["<circle cx=\"16\" cy=\"16\" r=\"6\"/><path d=\"M7 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2\"/><path d=\"M16 14v2l1 1\"/>","history directory clock"],"folder-closed":["<path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\"/><path d=\"M2 10h20\"/>","directory closed"],"folder-code":["<path d=\"M10 10.5 8 13l2 2.5\"/><path d=\"m14 10.5 2 2.5-2 2.5\"/><path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z\"/>","directory coding develop software"],"folder-cog":["<circle cx=\"18\" cy=\"18\" r=\"3\"/><path d=\"M10.3 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v3.3\"/><path d=\"m21.7 19.4-.9-.3\"/><path d=\"m15.2 16.9-.9-.3\"/><path d=\"m16.6 21.7.3-.9\"/><path d=\"m19.1 15.2.3-.9\"/><path d=\"m19.6 21.7-.4-1\"/><path d=\"m16.8 15.3-.4-1\"/><path d=\"m14.3 19.6 1-.4\"/><path d=\"m20.7 16.8 1-.4\"/>","directory settings control preferences cog edit gear"],"folder-dot":["<path d=\"M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z\"/><circle cx=\"12\" cy=\"13\" r=\"1\"/>","directory root project pinned active current cogged gear mechanical machinery configuration controls preferences settings system admin edit"],"folder-down":["<path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\"/><path d=\"M12 10v6\"/><path d=\"m15 13-3 3-3-3\"/>","directory download import export"],"folder-git":["<circle cx=\"12\" cy=\"13\" r=\"2\"/><path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\"/><path d=\"M14 13h3\"/><path d=\"M7 13h3\"/>","directory root project git repo"],"folder-git-2":["<path d=\"M9 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v5\"/><circle cx=\"13\" cy=\"12\" r=\"2\"/><path d=\"M18 19c-2.8 0-5-2.2-5-5v8\"/><circle cx=\"20\" cy=\"19\" r=\"2\"/>","directory root project git repo"],"folder-heart":["<path d=\"M11 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v1.5\"/><path d=\"M13.9 17.45c-1.2-1.2-1.14-2.8-.2-3.73a2.43 2.43 0 0 1 3.44 0l.36.34.34-.34a2.43 2.43 0 0 1 3.45-.01c.95.95 1 2.53-.2 3.74L17.5 21Z\"/>","directory heart favourite bookmark quick link"],"folder-input":["<path d=\"M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1\"/><path d=\"M2 13h10\"/><path d=\"m9 16 3-3-3-3\"/>","directory import export"],"folder-kanban":["<path d=\"M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z\"/><path d=\"M8 10v4\"/><path d=\"M12 10v2\"/><path d=\"M16 10v6\"/>","projects manage overview board tickets issues roadmap plan intentions productivity work agile code coding directory project root"],"folder-key":["<circle cx=\"16\" cy=\"20\" r=\"2\"/><path d=\"M10 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v2\"/><path d=\"m22 14-4.5 4.5\"/><path d=\"m21 15 1 1\"/>","directory key private security protected"],"folder-lock":["<rect width=\"8\" height=\"5\" x=\"14\" y=\"17\" rx=\"1\"/><path d=\"M10 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v2.5\"/><path d=\"M20 17v-2a2 2 0 1 0-4 0v2\"/>","directory lock private security protected"],"folder-minus":["<path d=\"M9 13h6\"/><path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\"/>","directory remove delete"],"folder-open":["<path d=\"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2\"/>","directory"],"folder-open-dot":["<path d=\"m6 14 1.45-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.55 6a2 2 0 0 1-1.94 1.5H4a2 2 0 0 1-2-2V5c0-1.1.9-2 2-2h3.93a2 2 0 0 1 1.66.9l.82 1.2a2 2 0 0 0 1.66.9H18a2 2 0 0 1 2 2v2\"/><circle cx=\"14\" cy=\"15\" r=\"1\"/>","directory root project active current pinned"],"folder-output":["<path d=\"M2 7.5V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-1.5\"/><path d=\"M2 13h10\"/><path d=\"m5 10-3 3 3 3\"/>","directory import export"],"folder-pen":["<path d=\"M2 11.5V5a2 2 0 0 1 2-2h3.9c.7 0 1.3.3 1.7.9l.8 1.2c.4.6 1 .9 1.7.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9.5\"/><path d=\"M11.378 13.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/>","directory rename"],"folder-plus":["<path d=\"M12 10v6\"/><path d=\"M9 13h6\"/><path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\"/>","directory add create new"],"folder-root":["<path d=\"M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z\"/><circle cx=\"12\" cy=\"13\" r=\"2\"/><path d=\"M12 15v5\"/>","directory root project git repo"],"folder-search":["<path d=\"M10.7 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v4.1\"/><path d=\"m21 21-1.9-1.9\"/><circle cx=\"17\" cy=\"17\" r=\"3\"/>","directory search find lost browser"],"folder-search-2":["<circle cx=\"11.5\" cy=\"12.5\" r=\"2.5\"/><path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\"/><path d=\"M13.3 14.3 15 16\"/>","directory search find lost browser"],"folder-symlink":["<path d=\"M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h7\"/><path d=\"m8 16 3-3-3-3\"/>","directory symlink symbolic link"],"folder-sync":["<path d=\"M9 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v.5\"/><path d=\"M12 10v4h4\"/><path d=\"m12 14 1.535-1.605a5 5 0 0 1 8 1.5\"/><path d=\"M22 22v-4h-4\"/><path d=\"m22 18-1.535 1.605a5 5 0 0 1-8-1.5\"/>","directory synchronize synchronise refresh reconnect transfer backup"],"folder-tree":["<path d=\"M20 10a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2.5a1 1 0 0 1-.8-.4l-.9-1.2A1 1 0 0 0 15 3h-2a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z\"/><path d=\"M20 21a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-2.9a1 1 0 0 1-.88-.55l-.42-.85a1 1 0 0 0-.92-.6H13a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z\"/><path d=\"M3 5a2 2 0 0 0 2 2h3\"/><path d=\"M3 3v13a2 2 0 0 0 2 2h3\"/>","directory tree browser"],"folder-up":["<path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\"/><path d=\"M12 10v6\"/><path d=\"m9 13 3-3 3 3\"/>","directory upload import export"],"folder-x":["<path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\"/><path d=\"m9.5 10.5 5 5\"/><path d=\"m14.5 10.5-5 5\"/>","directory remove delete"],"folders":["<path d=\"M20 17a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3.9a2 2 0 0 1-1.69-.9l-.81-1.2a2 2 0 0 0-1.67-.9H8a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2Z\"/><path d=\"M2 8v11a2 2 0 0 0 2 2h14\"/>","multiple copy directories"],"footprints":["<path d=\"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z\"/><path d=\"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z\"/><path d=\"M16 17h4\"/><path d=\"M4 13h4\"/>","steps walking foot feet trail shoe"],"forklift":["<path d=\"M12 12H5a2 2 0 0 0-2 2v5\"/><circle cx=\"13\" cy=\"19\" r=\"2\"/><circle cx=\"5\" cy=\"19\" r=\"2\"/><path d=\"M8 19h3m5-17v17h6M6 12V7c0-1.1.9-2 2-2h3l5 5\"/>","vehicle transport logistics"],"forward":["<polyline points=\"15 17 20 12 15 7\"/><path d=\"M4 18v-2a4 4 0 0 1 4-4h12\"/>","send share email"],"frame":["<line x1=\"22\" x2=\"2\" y1=\"6\" y2=\"6\"/><line x1=\"22\" x2=\"2\" y1=\"18\" y2=\"18\"/><line x1=\"6\" x2=\"6\" y1=\"2\" y2=\"22\"/><line x1=\"18\" x2=\"18\" y1=\"2\" y2=\"22\"/>","logo design tool"],"framer":["<path d=\"M5 16V9h14V2H5l14 14h-7m-7 0 7 7v-7m-7 0h7\"/>","logo design tool"],"frown":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M16 16s-1.5-2-4-2-4 2-4 2\"/><line x1=\"9\" x2=\"9.01\" y1=\"9\" y2=\"9\"/><line x1=\"15\" x2=\"15.01\" y1=\"9\" y2=\"9\"/>","emoji face bad sad emotion"],"fuel":["<line x1=\"3\" x2=\"15\" y1=\"22\" y2=\"22\"/><line x1=\"4\" x2=\"14\" y1=\"9\" y2=\"9\"/><path d=\"M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18\"/><path d=\"M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5\"/>","filling-station gas petrol tank"],"fullscreen":["<path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/><rect width=\"10\" height=\"8\" x=\"7\" y=\"8\" rx=\"1\"/>","expand zoom preview focus camera lens image"],"gallery-horizontal":["<path d=\"M2 3v18\"/><rect width=\"12\" height=\"18\" x=\"6\" y=\"3\" rx=\"2\"/><path d=\"M22 3v18\"/>","carousel pictures images scroll swipe album portfolio"],"gallery-horizontal-end":["<path d=\"M2 7v10\"/><path d=\"M6 5v14\"/><rect width=\"12\" height=\"18\" x=\"10\" y=\"3\" rx=\"2\"/>","carousel pictures images scroll swipe album portfolio history versions backup time machine"],"gallery-thumbnails":["<rect width=\"18\" height=\"14\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M4 21h1\"/><path d=\"M9 21h1\"/><path d=\"M14 21h1\"/><path d=\"M19 21h1\"/>","carousel pictures images album portfolio preview"],"gallery-vertical":["<path d=\"M3 2h18\"/><rect width=\"18\" height=\"12\" x=\"3\" y=\"6\" rx=\"2\"/><path d=\"M3 22h18\"/>","carousel pictures images scroll swipe album portfolio"],"gallery-vertical-end":["<path d=\"M7 2h10\"/><path d=\"M5 6h14\"/><rect width=\"18\" height=\"12\" x=\"3\" y=\"10\" rx=\"2\"/>","carousel pictures images scroll swipe album portfolio history versions backup time machine"],"gamepad":["<line x1=\"6\" x2=\"10\" y1=\"12\" y2=\"12\"/><line x1=\"8\" x2=\"8\" y1=\"10\" y2=\"14\"/><line x1=\"15\" x2=\"15.01\" y1=\"13\" y2=\"13\"/><line x1=\"18\" x2=\"18.01\" y1=\"11\" y2=\"11\"/><rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\"/>","console"],"gamepad-2":["<line x1=\"6\" x2=\"10\" y1=\"11\" y2=\"11\"/><line x1=\"8\" x2=\"8\" y1=\"9\" y2=\"13\"/><line x1=\"15\" x2=\"15.01\" y1=\"12\" y2=\"12\"/><line x1=\"18\" x2=\"18.01\" y1=\"10\" y2=\"10\"/><path d=\"M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z\"/>","console"],"gauge":["<path d=\"m12 14 4-4\"/><path d=\"M3.34 19a10 10 0 1 1 17.32 0\"/>","dashboard dial meter speed pressure measure level"],"gavel":["<path d=\"m14.5 12.5-8 8a2.119 2.119 0 1 1-3-3l8-8\"/><path d=\"m16 16 6-6\"/><path d=\"m8 8 6-6\"/><path d=\"m9 7 8 8\"/><path d=\"m21 11-8-8\"/>","hammer mallet"],"gem":["<path d=\"M6 3h12l4 6-10 13L2 9Z\"/><path d=\"M11 3 8 9l4 13 4-13-3-6\"/><path d=\"M2 9h20\"/>","diamond crystal ruby jewellery price special present gift ring wedding proposal marriage rubygems"],"ghost":["<path d=\"M9 10h.01\"/><path d=\"M15 10h.01\"/><path d=\"M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z\"/>","pac-man spooky"],"gift":["<rect x=\"3\" y=\"8\" width=\"18\" height=\"4\" rx=\"1\"/><path d=\"M12 8v13\"/><path d=\"M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7\"/><path d=\"M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5\"/>","present box birthday party"],"git-branch":["<line x1=\"6\" x2=\"6\" y1=\"3\" y2=\"15\"/><circle cx=\"18\" cy=\"6\" r=\"3\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><path d=\"M18 9a9 9 0 0 1-9 9\"/>","code version control"],"git-branch-plus":["<path d=\"M6 3v12\"/><path d=\"M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z\"/><path d=\"M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z\"/><path d=\"M15 6a9 9 0 0 0-9 9\"/><path d=\"M18 15v6\"/><path d=\"M21 18h-6\"/>","add create +"],"git-commit-horizontal":["<circle cx=\"12\" cy=\"12\" r=\"3\"/><line x1=\"3\" x2=\"9\" y1=\"12\" y2=\"12\"/><line x1=\"15\" x2=\"21\" y1=\"12\" y2=\"12\"/>","code version control waypoint stop station"],"git-commit-vertical":["<path d=\"M12 3v6\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 15v6\"/>","code version control waypoint stop station"],"git-compare":["<circle cx=\"18\" cy=\"18\" r=\"3\"/><circle cx=\"6\" cy=\"6\" r=\"3\"/><path d=\"M13 6h3a2 2 0 0 1 2 2v7\"/><path d=\"M11 18H8a2 2 0 0 1-2-2V9\"/>","code version control diff"],"git-compare-arrows":["<circle cx=\"5\" cy=\"6\" r=\"3\"/><path d=\"M12 6h5a2 2 0 0 1 2 2v7\"/><path d=\"m15 9-3-3 3-3\"/><circle cx=\"19\" cy=\"18\" r=\"3\"/><path d=\"M12 18H7a2 2 0 0 1-2-2V9\"/><path d=\"m9 15 3 3-3 3\"/>","code version control diff"],"git-fork":["<circle cx=\"12\" cy=\"18\" r=\"3\"/><circle cx=\"6\" cy=\"6\" r=\"3\"/><circle cx=\"18\" cy=\"6\" r=\"3\"/><path d=\"M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9\"/><path d=\"M12 12v3\"/>","code version control"],"git-graph":["<circle cx=\"5\" cy=\"6\" r=\"3\"/><path d=\"M5 9v6\"/><circle cx=\"5\" cy=\"18\" r=\"3\"/><path d=\"M12 3v18\"/><circle cx=\"19\" cy=\"6\" r=\"3\"/><path d=\"M16 15.7A9 9 0 0 0 19 9\"/>","code version control commit graph commits gitlens"],"git-merge":["<circle cx=\"18\" cy=\"18\" r=\"3\"/><circle cx=\"6\" cy=\"6\" r=\"3\"/><path d=\"M6 21V9a9 9 0 0 0 9 9\"/>","code version control"],"git-pull-request":["<circle cx=\"18\" cy=\"18\" r=\"3\"/><circle cx=\"6\" cy=\"6\" r=\"3\"/><path d=\"M13 6h3a2 2 0 0 1 2 2v7\"/><line x1=\"6\" x2=\"6\" y1=\"9\" y2=\"21\"/>","code version control open"],"git-pull-request-arrow":["<circle cx=\"5\" cy=\"6\" r=\"3\"/><path d=\"M5 9v12\"/><circle cx=\"19\" cy=\"18\" r=\"3\"/><path d=\"m15 9-3-3 3-3\"/><path d=\"M12 6h5a2 2 0 0 1 2 2v7\"/>","code version control open"],"git-pull-request-closed":["<circle cx=\"6\" cy=\"6\" r=\"3\"/><path d=\"M6 9v12\"/><path d=\"m21 3-6 6\"/><path d=\"m21 9-6-6\"/><path d=\"M18 11.5V15\"/><circle cx=\"18\" cy=\"18\" r=\"3\"/>","code version control rejected closed cancelled x"],"git-pull-request-create":["<circle cx=\"6\" cy=\"6\" r=\"3\"/><path d=\"M6 9v12\"/><path d=\"M13 6h3a2 2 0 0 1 2 2v3\"/><path d=\"M18 15v6\"/><path d=\"M21 18h-6\"/>","code version control open plus add +"],"git-pull-request-create-arrow":["<circle cx=\"5\" cy=\"6\" r=\"3\"/><path d=\"M5 9v12\"/><path d=\"m15 9-3-3 3-3\"/><path d=\"M12 6h5a2 2 0 0 1 2 2v3\"/><path d=\"M19 15v6\"/><path d=\"M22 18h-6\"/>","code version control open plus add +"],"git-pull-request-draft":["<circle cx=\"18\" cy=\"18\" r=\"3\"/><circle cx=\"6\" cy=\"6\" r=\"3\"/><path d=\"M18 6V5\"/><path d=\"M18 11v-1\"/><line x1=\"6\" x2=\"6\" y1=\"9\" y2=\"21\"/>","code version control open draft dashed"],"github":["<path d=\"M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4\"/><path d=\"M9 18c-4.51 2-5-2-7-2\"/>","logo version control"],"gitlab":["<path d=\"m22 13.29-3.33-10a.42.42 0 0 0-.14-.18.38.38 0 0 0-.22-.11.39.39 0 0 0-.23.07.42.42 0 0 0-.14.18l-2.26 6.67H8.32L6.1 3.26a.42.42 0 0 0-.1-.18.38.38 0 0 0-.26-.08.39.39 0 0 0-.23.07.42.42 0 0 0-.14.18L2 13.29a.74.74 0 0 0 .27.83L12 21l9.69-6.88a.71.71 0 0 0 .31-.83Z\"/>","logo version control"],"glass-water":["<path d=\"M5.116 4.104A1 1 0 0 1 6.11 3h11.78a1 1 0 0 1 .994 1.105L17.19 20.21A2 2 0 0 1 15.2 22H8.8a2 2 0 0 1-2-1.79z\"/><path d=\"M6 12a5 5 0 0 1 6 0 5 5 0 0 0 6 0\"/>","beverage drink glass water"],"glasses":["<circle cx=\"6\" cy=\"15\" r=\"4\"/><circle cx=\"18\" cy=\"15\" r=\"4\"/><path d=\"M14 15a2 2 0 0 0-2-2 2 2 0 0 0-2 2\"/><path d=\"M2.5 13 5 7c.7-1.3 1.4-2 3-2\"/><path d=\"M21.5 13 19 7c-.7-1.3-1.5-2-3-2\"/>","glasses spectacles"],"globe":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"/><path d=\"M2 12h20\"/>","world browser language translate"],"globe-lock":["<path d=\"M15.686 15A14.5 14.5 0 0 1 12 22a14.5 14.5 0 0 1 0-20 10 10 0 1 0 9.542 13\"/><path d=\"M2 12h8.5\"/><path d=\"M20 6V4a2 2 0 1 0-4 0v2\"/><rect width=\"8\" height=\"5\" x=\"14\" y=\"6\" rx=\"1\"/>","vpn private privacy network world browser security encryption protection connection"],"goal":["<path d=\"M12 13V2l8 4-8 4\"/><path d=\"M20.561 10.222a9 9 0 1 1-12.55-5.29\"/><path d=\"M8.002 9.997a5 5 0 1 0 8.9 2.02\"/>","flag bullseye"],"grab":["<path d=\"M18 11.5V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1.4\"/><path d=\"M14 10V8a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2\"/><path d=\"M10 9.9V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v5\"/><path d=\"M6 14a2 2 0 0 0-2-2a2 2 0 0 0-2 2\"/><path d=\"M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8 2 2 0 1 1 4 0\"/>","hand"],"graduation-cap":["<path d=\"M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z\"/><path d=\"M22 10v6\"/><path d=\"M6 12.5V16a6 3 0 0 0 12 0v-3.5\"/>","school university learn study mortarboard education ceremony academic hat diploma bachlor's master's doctorate"],"grape":["<path d=\"M22 5V2l-5.89 5.89\"/><circle cx=\"16.6\" cy=\"15.89\" r=\"3\"/><circle cx=\"8.11\" cy=\"7.4\" r=\"3\"/><circle cx=\"12.35\" cy=\"11.65\" r=\"3\"/><circle cx=\"13.91\" cy=\"5.85\" r=\"3\"/><circle cx=\"18.15\" cy=\"10.09\" r=\"3\"/><circle cx=\"6.56\" cy=\"13.2\" r=\"3\"/><circle cx=\"10.8\" cy=\"17.44\" r=\"3\"/><circle cx=\"5\" cy=\"19\" r=\"3\"/>","fruit wine food"],"grid-2x2":["<path d=\"M12 3v18\"/><path d=\"M3 12h18\"/><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/>","table rows columns blocks plot land geometry measure size width height distance surface area square meter acre window skylight"],"grid-2x2-check":["<path d=\"M12 3v17a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1H3\"/><path d=\"m16 19 2 2 4-4\"/>","table rows columns blocks plot land geometry measure data size width height distance surface area square meter acre"],"grid-2x2-plus":["<path d=\"M12 3v17a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1H3\"/><path d=\"M16 19h6\"/><path d=\"M19 22v-6\"/>","table rows columns blocks plot land geometry measure data size width height distance surface area square meter acre"],"grid-2x2-x":["<path d=\"M12 3v17a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1H3\"/><path d=\"m16 16 5 5\"/><path d=\"m16 21 5-5\"/>","table rows columns data blocks plot land geometry measure size width height distance surface area square meter acre"],"grid-3x3":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 9h18\"/><path d=\"M3 15h18\"/><path d=\"M9 3v18\"/><path d=\"M15 3v18\"/>","table rows columns"],"grip":["<circle cx=\"12\" cy=\"5\" r=\"1\"/><circle cx=\"19\" cy=\"5\" r=\"1\"/><circle cx=\"5\" cy=\"5\" r=\"1\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/><circle cx=\"19\" cy=\"12\" r=\"1\"/><circle cx=\"5\" cy=\"12\" r=\"1\"/><circle cx=\"12\" cy=\"19\" r=\"1\"/><circle cx=\"19\" cy=\"19\" r=\"1\"/><circle cx=\"5\" cy=\"19\" r=\"1\"/>","grab dots handle move drag"],"grip-horizontal":["<circle cx=\"12\" cy=\"9\" r=\"1\"/><circle cx=\"19\" cy=\"9\" r=\"1\"/><circle cx=\"5\" cy=\"9\" r=\"1\"/><circle cx=\"12\" cy=\"15\" r=\"1\"/><circle cx=\"19\" cy=\"15\" r=\"1\"/><circle cx=\"5\" cy=\"15\" r=\"1\"/>","grab dots handle move drag"],"grip-vertical":["<circle cx=\"9\" cy=\"12\" r=\"1\"/><circle cx=\"9\" cy=\"5\" r=\"1\"/><circle cx=\"9\" cy=\"19\" r=\"1\"/><circle cx=\"15\" cy=\"12\" r=\"1\"/><circle cx=\"15\" cy=\"5\" r=\"1\"/><circle cx=\"15\" cy=\"19\" r=\"1\"/>","grab dots handle move drag"],"group":["<path d=\"M3 7V5c0-1.1.9-2 2-2h2\"/><path d=\"M17 3h2c1.1 0 2 .9 2 2v2\"/><path d=\"M21 17v2c0 1.1-.9 2-2 2h-2\"/><path d=\"M7 21H5c-1.1 0-2-.9-2-2v-2\"/><rect width=\"7\" height=\"5\" x=\"7\" y=\"7\" rx=\"1\"/><rect width=\"7\" height=\"5\" x=\"10\" y=\"12\" rx=\"1\"/>","cubes packages parts units collection cluster gather dashed"],"ham":["<path d=\"M13.144 21.144A7.274 10.445 45 1 0 2.856 10.856\"/><path d=\"M13.144 21.144A7.274 4.365 45 0 0 2.856 10.856a7.274 4.365 45 0 0 10.288 10.288\"/><path d=\"M16.565 10.435 18.6 8.4a2.501 2.501 0 1 0 1.65-4.65 2.5 2.5 0 1 0-4.66 1.66l-2.024 2.025\"/><path d=\"m8.5 16.5-1-1\"/>","food pork pig meat bone hock knuckle gammon cured"],"hammer":["<path d=\"m15 12-8.373 8.373a1 1 0 1 1-3-3L12 9\"/><path d=\"m18 15 4-4\"/><path d=\"m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172V7l-2.26-2.26a6 6 0 0 0-4.202-1.756L9 2.96l.92.82A6.18 6.18 0 0 1 12 8.4V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5\"/>","mallet nails diy toolbox build construction"],"hand":["<path d=\"M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2\"/><path d=\"M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2\"/><path d=\"M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8\"/><path d=\"M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15\"/>","wave move mouse grab"],"hand-coins":["<path d=\"M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17\"/><path d=\"m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9\"/><path d=\"m2 16 6 6\"/><circle cx=\"16\" cy=\"9\" r=\"2.9\"/><circle cx=\"6\" cy=\"5\" r=\"3\"/>","savings banking money finance offers mortgage payment received wage payroll allowance pocket money handout pennies"],"hand-heart":["<path d=\"M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16\"/><path d=\"m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9\"/><path d=\"m2 15 6 6\"/><path d=\"M19.5 8.5c.7-.7 1.5-1.6 1.5-2.7A2.73 2.73 0 0 0 16 4a2.78 2.78 0 0 0-5 1.8c0 1.2.8 2 1.5 2.8L16 12Z\"/>","love like emotion"],"hand-helping":["<path d=\"M11 12h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 14\"/><path d=\"m7 18 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9\"/><path d=\"m2 13 6 6\"/>","agreement help proposal charity begging terms"],"hand-metal":["<path d=\"M18 12.5V10a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1.4\"/><path d=\"M14 11V9a2 2 0 1 0-4 0v2\"/><path d=\"M10 10.5V5a2 2 0 1 0-4 0v9\"/><path d=\"m7 15-1.76-1.76a2 2 0 0 0-2.83 2.82l3.6 3.6C7.5 21.14 9.2 22 12 22h2a8 8 0 0 0 8-8V7a2 2 0 1 0-4 0v5\"/>","rock"],"hand-platter":["<path d=\"M12 3V2\"/><path d=\"m15.4 17.4 3.2-2.8a2 2 0 1 1 2.8 2.9l-3.6 3.3c-.7.8-1.7 1.2-2.8 1.2h-4c-1.1 0-2.1-.4-2.8-1.2l-1.302-1.464A1 1 0 0 0 6.151 19H5\"/><path d=\"M2 14h12a2 2 0 0 1 0 4h-2\"/><path d=\"M4 10h16\"/><path d=\"M5 10a7 7 0 0 1 14 0\"/><path d=\"M5 14v6a1 1 0 0 1-1 1H2\"/>","waiter waitress restaurant table service served dinner dining meal course luxury"],"handshake":["<path d=\"m11 17 2 2a1 1 0 1 0 3-3\"/><path d=\"m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4\"/><path d=\"m21 3 1 11h-2\"/><path d=\"M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3\"/><path d=\"M3 4h8\"/>","agreement partnership deal business assistance cooperation friendship union terms"],"hard-drive":["<line x1=\"22\" x2=\"2\" y1=\"12\" y2=\"12\"/><path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\"/><line x1=\"6\" x2=\"6.01\" y1=\"16\" y2=\"16\"/><line x1=\"10\" x2=\"10.01\" y1=\"16\" y2=\"16\"/>","computer server memory data ssd disk hard disk"],"hard-drive-download":["<path d=\"M12 2v8\"/><path d=\"m16 6-4 4-4-4\"/><rect width=\"20\" height=\"8\" x=\"2\" y=\"14\" rx=\"2\"/><path d=\"M6 18h.01\"/><path d=\"M10 18h.01\"/>","computer server memory data ssd disk hard disk save"],"hard-drive-upload":["<path d=\"m16 6-4-4-4 4\"/><path d=\"M12 2v8\"/><rect width=\"20\" height=\"8\" x=\"2\" y=\"14\" rx=\"2\"/><path d=\"M6 18h.01\"/><path d=\"M10 18h.01\"/>","computer server memory data ssd disk hard disk save"],"hard-hat":["<path d=\"M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5\"/><path d=\"M14 6a6 6 0 0 1 6 6v3\"/><path d=\"M4 15v-3a6 6 0 0 1 6-6\"/><rect x=\"2\" y=\"15\" width=\"20\" height=\"4\" rx=\"1\"/>","helmet construction safety savety"],"hash":["<line x1=\"4\" x2=\"20\" y1=\"9\" y2=\"9\"/><line x1=\"4\" x2=\"20\" y1=\"15\" y2=\"15\"/><line x1=\"10\" x2=\"8\" y1=\"3\" y2=\"21\"/><line x1=\"16\" x2=\"14\" y1=\"3\" y2=\"21\"/>","hashtag number pound"],"haze":["<path d=\"m5.2 6.2 1.4 1.4\"/><path d=\"M2 13h2\"/><path d=\"M20 13h2\"/><path d=\"m17.4 7.6 1.4-1.4\"/><path d=\"M22 17H2\"/><path d=\"M22 21H2\"/><path d=\"M16 13a4 4 0 0 0-8 0\"/><path d=\"M12 5V2.5\"/>","mist fog"],"hdmi-port":["<path d=\"M22 9a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h1l2 2h12l2-2h1a1 1 0 0 0 1-1Z\"/><path d=\"M7.5 12h9\"/>","socket plug slot controller connector interface console signal audio video visual av data input output"],"heading":["<path d=\"M6 12h12\"/><path d=\"M6 20V4\"/><path d=\"M18 20V4\"/>","h1 html markup markdown"],"heading-1":["<path d=\"M4 12h8\"/><path d=\"M4 18V6\"/><path d=\"M12 18V6\"/><path d=\"m17 12 3-2v8\"/>","h1 html markup markdown"],"heading-2":["<path d=\"M4 12h8\"/><path d=\"M4 18V6\"/><path d=\"M12 18V6\"/><path d=\"M21 18h-4c0-4 4-3 4-6 0-1.5-2-2.5-4-1\"/>","h2 html markup markdown"],"heading-3":["<path d=\"M4 12h8\"/><path d=\"M4 18V6\"/><path d=\"M12 18V6\"/><path d=\"M17.5 10.5c1.7-1 3.5 0 3.5 1.5a2 2 0 0 1-2 2\"/><path d=\"M17 17.5c2 1.5 4 .3 4-1.5a2 2 0 0 0-2-2\"/>","h3 html markup markdown"],"heading-4":["<path d=\"M12 18V6\"/><path d=\"M17 10v3a1 1 0 0 0 1 1h3\"/><path d=\"M21 10v8\"/><path d=\"M4 12h8\"/><path d=\"M4 18V6\"/>","h4 html markup markdown"],"heading-5":["<path d=\"M4 12h8\"/><path d=\"M4 18V6\"/><path d=\"M12 18V6\"/><path d=\"M17 13v-3h4\"/><path d=\"M17 17.7c.4.2.8.3 1.3.3 1.5 0 2.7-1.1 2.7-2.5S19.8 13 18.3 13H17\"/>","h5 html markup markdown"],"heading-6":["<path d=\"M4 12h8\"/><path d=\"M4 18V6\"/><path d=\"M12 18V6\"/><circle cx=\"19\" cy=\"16\" r=\"2\"/><path d=\"M20 10c-2 2-3 3.5-3 6\"/>","h6 html markup markdown"],"headphone-off":["<path d=\"M21 14h-1.343\"/><path d=\"M9.128 3.47A9 9 0 0 1 21 12v3.343\"/><path d=\"m2 2 20 20\"/><path d=\"M20.414 20.414A2 2 0 0 1 19 21h-1a2 2 0 0 1-2-2v-3\"/><path d=\"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 2.636-6.364\"/>","music audio sound mute off"],"headphones":["<path d=\"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3\"/>","music audio sound"],"headset":["<path d=\"M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z\"/><path d=\"M21 16v2a4 4 0 0 1-4 4h-5\"/>","music audio sound gaming headphones headset call center phone telephone voip video"],"heart":["<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\"/>","like love emotion suit playing cards"],"heart-crack":["<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\"/><path d=\"m12 13-1-1 2-2-3-3 2-2\"/>","heartbreak sadness emotion"],"heart-handshake":["<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\"/><path d=\"M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66\"/><path d=\"m18 15-2-2\"/><path d=\"m15 18-2-2\"/>","agreement charity help deal terms emotion together handshake"],"heart-off":["<line x1=\"2\" y1=\"2\" x2=\"22\" y2=\"22\"/><path d=\"M16.5 16.5 12 21l-7-7c-1.5-1.45-3-3.2-3-5.5a5.5 5.5 0 0 1 2.14-4.35\"/><path d=\"M8.76 3.1c1.15.22 2.13.78 3.24 1.9 1.5-1.5 2.74-2 4.5-2A5.5 5.5 0 0 1 22 8.5c0 2.12-1.3 3.78-2.67 5.17\"/>","unlike dislike hate emotion"],"heart-pulse":["<path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\"/><path d=\"M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27\"/>","heartbeat pulse health medical blood pressure cardiac systole diastole"],"heater":["<path d=\"M11 8c2-3-2-3 0-6\"/><path d=\"M15.5 8c2-3-2-3 0-6\"/><path d=\"M6 10h.01\"/><path d=\"M6 14h.01\"/><path d=\"M10 16v-4\"/><path d=\"M14 16v-4\"/><path d=\"M18 16v-4\"/><path d=\"M20 6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3\"/><path d=\"M5 20v2\"/><path d=\"M19 20v2\"/>","heating warmth comfort fire stove electric electronics amenities"],"hexagon":["<path d=\"M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z\"/>","shape node.js logo"],"highlighter":["<path d=\"m9 11-6 6v3h9l3-3\"/><path d=\"m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4\"/>","mark text"],"history":["<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/><path d=\"M12 7v5l4 2\"/>","time redo undo rewind timeline version time machine backup rotate ccw"],"hop":["<path d=\"M10.82 16.12c1.69.6 3.91.79 5.18.85.55.03 1-.42.97-.97-.06-1.27-.26-3.5-.85-5.18\"/><path d=\"M11.5 6.5c1.64 0 5-.38 6.71-1.07.52-.2.55-.82.12-1.17A10 10 0 0 0 4.26 18.33c.35.43.96.4 1.17-.12.69-1.71 1.07-5.07 1.07-6.71 1.34.45 3.1.9 4.88.62a.88.88 0 0 0 .73-.74c.3-2.14-.15-3.5-.61-4.88\"/><path d=\"M15.62 16.95c.2.85.62 2.76.5 4.28a.77.77 0 0 1-.9.7 16.64 16.64 0 0 1-4.08-1.36\"/><path d=\"M16.13 21.05c1.65.63 3.68.84 4.87.91a.9.9 0 0 0 .96-.96 17.68 17.68 0 0 0-.9-4.87\"/><path d=\"M16.94 15.62c.86.2 2.77.62 4.29.5a.77.77 0 0 0 .7-.9 16.64 16.64 0 0 0-1.36-4.08\"/><path d=\"M17.99 5.52a20.82 20.82 0 0 1 3.15 4.5.8.8 0 0 1-.68 1.13c-2.33.2-5.3-.32-8.27-1.57\"/><path d=\"M4.93 4.93 3 3a.7.7 0 0 1 0-1\"/><path d=\"M9.58 12.18c1.24 2.98 1.77 5.95 1.57 8.28a.8.8 0 0 1-1.13.68 20.82 20.82 0 0 1-4.5-3.15\"/>","beer brewery drink"],"hop-off":["<path d=\"M10.82 16.12c1.69.6 3.91.79 5.18.85.28.01.53-.09.7-.27\"/><path d=\"M11.14 20.57c.52.24 2.44 1.12 4.08 1.37.46.06.86-.25.9-.71.12-1.52-.3-3.43-.5-4.28\"/><path d=\"M16.13 21.05c1.65.63 3.68.84 4.87.91a.9.9 0 0 0 .7-.26\"/><path d=\"M17.99 5.52a20.83 20.83 0 0 1 3.15 4.5.8.8 0 0 1-.68 1.13c-1.17.1-2.5.02-3.9-.25\"/><path d=\"M20.57 11.14c.24.52 1.12 2.44 1.37 4.08.04.3-.08.59-.31.75\"/><path d=\"M4.93 4.93a10 10 0 0 0-.67 13.4c.35.43.96.4 1.17-.12.69-1.71 1.07-5.07 1.07-6.71 1.34.45 3.1.9 4.88.62a.85.85 0 0 0 .48-.24\"/><path d=\"M5.52 17.99c1.05.95 2.91 2.42 4.5 3.15a.8.8 0 0 0 1.13-.68c.2-2.34-.33-5.3-1.57-8.28\"/><path d=\"M8.35 2.68a10 10 0 0 1 9.98 1.58c.43.35.4.96-.12 1.17-1.5.6-4.3.98-6.07 1.05\"/><path d=\"m2 2 20 20\"/>","beer brewery drink hop free allergy intolerance diet"],"hospital":["<path d=\"M12 6v4\"/><path d=\"M14 14h-4\"/><path d=\"M14 18h-4\"/><path d=\"M14 8h-4\"/><path d=\"M18 12h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2\"/><path d=\"M18 22V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v18\"/>","infirmary sanatorium healthcare doctor hospice clinic emergency room ward building medical vet"],"hotel":["<path d=\"M10 22v-6.57\"/><path d=\"M12 11h.01\"/><path d=\"M12 7h.01\"/><path d=\"M14 15.43V22\"/><path d=\"M15 16a5 5 0 0 0-6 0\"/><path d=\"M16 11h.01\"/><path d=\"M16 7h.01\"/><path d=\"M8 11h.01\"/><path d=\"M8 7h.01\"/><rect x=\"4\" y=\"2\" width=\"16\" height=\"20\" rx=\"2\"/>","building hostel motel inn"],"hourglass":["<path d=\"M5 22h14\"/><path d=\"M5 2h14\"/><path d=\"M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22\"/><path d=\"M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2\"/>","timer time sandglass"],"house":["<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>","home living building residence architecture"],"house-plug":["<path d=\"M10 12V8.964\"/><path d=\"M14 12V8.964\"/><path d=\"M15 12a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-2a1 1 0 0 1 1-1z\"/><path d=\"M8.5 21H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2v-2\"/>","home living building residence architecture autarky energy"],"house-plus":["<path d=\"M13.22 2.416a2 2 0 0 0-2.511.057l-7 5.999A2 2 0 0 0 3 10v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7.354\"/><path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M15 6h6\"/><path d=\"M18 3v6\"/>","home living medical new addition building residence architecture"],"ice-cream-bowl":["<path d=\"M12 17c5 0 8-2.69 8-6H4c0 3.31 3 6 8 6m-4 4h8m-4-3v3M5.14 11a3.5 3.5 0 1 1 6.71 0\"/><path d=\"M12.14 11a3.5 3.5 0 1 1 6.71 0\"/><path d=\"M15.5 6.5a3.5 3.5 0 1 0-7 0\"/>","gelato food dessert dish restaurant course meal"],"ice-cream-cone":["<path d=\"m7 11 4.08 10.35a1 1 0 0 0 1.84 0L17 11\"/><path d=\"M17 7A5 5 0 0 0 7 7\"/><path d=\"M17 7a2 2 0 0 1 0 4H7a2 2 0 0 1 0-4\"/>","gelato food"],"id-card":["<path d=\"M16 10h2\"/><path d=\"M16 14h2\"/><path d=\"M6.17 15a3 3 0 0 1 5.66 0\"/><circle cx=\"9\" cy=\"11\" r=\"2\"/><rect x=\"2\" y=\"5\" width=\"20\" height=\"14\" rx=\"2\"/>","card badge identity authentication secure"],"image":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"/>","picture photo"],"image-down":["<path d=\"M10.3 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10l-3.1-3.1a2 2 0 0 0-2.814.014L6 21\"/><path d=\"m14 19 3 3v-5.5\"/><path d=\"m17 22 3-3\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/>","picture photo download save export"],"image-minus":["<path d=\"M21 9v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7\"/><line x1=\"16\" x2=\"22\" y1=\"5\" y2=\"5\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"/>","remove delete"],"image-off":["<line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\"/><path d=\"M10.41 10.41a2 2 0 1 1-2.83-2.83\"/><line x1=\"13.5\" x2=\"6\" y1=\"13.5\" y2=\"21\"/><line x1=\"18\" x2=\"21\" y1=\"12\" y2=\"15\"/><path d=\"M3.59 3.59A1.99 1.99 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59\"/><path d=\"M21 15V5a2 2 0 0 0-2-2H9\"/>","picture photo"],"image-play":["<path d=\"m11 16-5 5\"/><path d=\"M11 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6.5\"/><path d=\"M15.765 22a.5.5 0 0 1-.765-.424V13.38a.5.5 0 0 1 .765-.424l5.878 3.674a1 1 0 0 1 0 1.696z\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/>","picture gif photo"],"image-plus":["<path d=\"M16 5h6\"/><path d=\"M19 2v6\"/><path d=\"M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5\"/><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/>","add create picture"],"image-up":["<path d=\"M10.3 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10l-3.1-3.1a2 2 0 0 0-2.814.014L6 21\"/><path d=\"m14 19.5 3-3 3 3\"/><path d=\"M17 22v-5.5\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/>","picture photo upload import"],"image-upscale":["<path d=\"M16 3h5v5\"/><path d=\"M17 21h2a2 2 0 0 0 2-2\"/><path d=\"M21 12v3\"/><path d=\"m21 3-5 5\"/><path d=\"M3 7V5a2 2 0 0 1 2-2\"/><path d=\"m5 21 4.144-4.144a1.21 1.21 0 0 1 1.712 0L13 19\"/><path d=\"M9 3h3\"/><rect x=\"3\" y=\"11\" width=\"10\" height=\"10\" rx=\"1\"/>","resize picture sharpen increase"],"images":["<path d=\"M18 22H4a2 2 0 0 1-2-2V6\"/><path d=\"m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18\"/><circle cx=\"12\" cy=\"8\" r=\"2\"/><rect width=\"16\" height=\"16\" x=\"6\" y=\"2\" rx=\"2\"/>","picture photo multiple copy gallery album collection slideshow showcase"],"import":["<path d=\"M12 3v12\"/><path d=\"m8 11 4 4 4-4\"/><path d=\"M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-4\"/>","save"],"inbox":["<polyline points=\"22 12 16 12 14 15 10 15 8 12 2 12\"/><path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\"/>","email"],"indent-decrease":["<path d=\"M21 12H11\"/><path d=\"M21 18H11\"/><path d=\"M21 6H11\"/><path d=\"m7 8-4 4 4 4\"/>","text tab"],"indent-increase":["<path d=\"M21 12H11\"/><path d=\"M21 18H11\"/><path d=\"M21 6H11\"/><path d=\"m3 8 4 4-4 4\"/>","text tab"],"indian-rupee":["<path d=\"M6 3h12\"/><path d=\"M6 8h12\"/><path d=\"m6 13 8.5 8\"/><path d=\"M6 13h3\"/><path d=\"M9 13c6.667 0 6.667-10 0-10\"/>","currency money payment"],"infinity":["<path d=\"M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4Z\"/>","unlimited forever loop math"],"info":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 16v-4\"/><path d=\"M12 8h.01\"/>","help"],"inspection-panel":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M7 7h.01\"/><path d=\"M17 7h.01\"/><path d=\"M7 17h.01\"/><path d=\"M17 17h.01\"/>","access cover tile metal materials screws"],"instagram":["<rect width=\"20\" height=\"20\" x=\"2\" y=\"2\" rx=\"5\" ry=\"5\"/><path d=\"M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z\"/><line x1=\"17.5\" x2=\"17.51\" y1=\"6.5\" y2=\"6.5\"/>","logo camera social"],"italic":["<line x1=\"19\" x2=\"10\" y1=\"4\" y2=\"4\"/><line x1=\"14\" x2=\"5\" y1=\"20\" y2=\"20\"/><line x1=\"15\" x2=\"9\" y1=\"4\" y2=\"20\"/>","oblique text format"],"iteration-ccw":["<path d=\"M20 10c0-4.4-3.6-8-8-8s-8 3.6-8 8 3.6 8 8 8h8\"/><polyline points=\"16 14 20 18 16 22\"/>","arrow right"],"iteration-cw":["<path d=\"M4 10c0-4.4 3.6-8 8-8s8 3.6 8 8-3.6 8-8 8H4\"/><polyline points=\"8 22 4 18 8 14\"/>","arrow left"],"japanese-yen":["<path d=\"M12 9.5V21m0-11.5L6 3m6 6.5L18 3\"/><path d=\"M6 15h12\"/><path d=\"M6 11h12\"/>","currency money payment"],"joystick":["<path d=\"M21 17a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2Z\"/><path d=\"M6 15v-2\"/><path d=\"M12 15V9\"/><circle cx=\"12\" cy=\"6\" r=\"3\"/>","game console control stick"],"kanban":["<path d=\"M6 5v11\"/><path d=\"M12 5v6\"/><path d=\"M18 5v14\"/>","projects manage overview board tickets issues roadmap plan intentions productivity work agile code coding"],"key":["<path d=\"m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4\"/><path d=\"m21 2-9.6 9.6\"/><circle cx=\"7.5\" cy=\"15.5\" r=\"5.5\"/>","password login authentication secure unlock keychain key ring fob"],"key-square":["<path d=\"M12.4 2.7a2.5 2.5 0 0 1 3.4 0l5.5 5.5a2.5 2.5 0 0 1 0 3.4l-3.7 3.7a2.5 2.5 0 0 1-3.4 0L8.7 9.8a2.5 2.5 0 0 1 0-3.4z\"/><path d=\"m14 7 3 3\"/><path d=\"m9.4 10.6-6.814 6.814A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814\"/>","password login authentication secure unlock car key"],"keyboard":["<path d=\"M10 8h.01\"/><path d=\"M12 12h.01\"/><path d=\"M14 8h.01\"/><path d=\"M16 12h.01\"/><path d=\"M18 8h.01\"/><path d=\"M6 8h.01\"/><path d=\"M7 16h10\"/><path d=\"M8 12h.01\"/><rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"/>","layout spell settings mouse"],"keyboard-music":["<rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"/><path d=\"M6 8h4\"/><path d=\"M14 8h.01\"/><path d=\"M18 8h.01\"/><path d=\"M2 12h20\"/><path d=\"M6 12v4\"/><path d=\"M10 12v4\"/><path d=\"M14 12v4\"/><path d=\"M18 12v4\"/>","music audio sound noise notes keys chord octave midi controller instrument electric signal digital studio production producer pianist piano play performance concert"],"keyboard-off":["<path d=\"M 20 4 A2 2 0 0 1 22 6\"/><path d=\"M 22 6 L 22 16.41\"/><path d=\"M 7 16 L 16 16\"/><path d=\"M 9.69 4 L 20 4\"/><path d=\"M14 8h.01\"/><path d=\"M18 8h.01\"/><path d=\"m2 2 20 20\"/><path d=\"M20 20H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2\"/><path d=\"M6 8h.01\"/><path d=\"M8 12h.01\"/>","unkeys layout spell settings mouse"],"lamp":["<path d=\"M8 2h8l4 10H4L8 2Z\"/><path d=\"M12 12v6\"/><path d=\"M8 22v-2c0-1.1.9-2 2-2h4a2 2 0 0 1 2 2v2H8Z\"/>","lighting household home furniture"],"lamp-ceiling":["<path d=\"M12 2v5\"/><path d=\"M6 7h12l4 9H2l4-9Z\"/><path d=\"M9.17 16a3 3 0 1 0 5.66 0\"/>","lighting household home furniture"],"lamp-desk":["<path d=\"m14 5-3 3 2 7 8-8-7-2Z\"/><path d=\"m14 5-3 3-3-3 3-3 3 3Z\"/><path d=\"M9.5 6.5 4 12l3 6\"/><path d=\"M3 22v-2c0-1.1.9-2 2-2h4a2 2 0 0 1 2 2v2H3Z\"/>","lighting household office desk home furniture"],"lamp-floor":["<path d=\"M9 2h6l3 7H6l3-7Z\"/><path d=\"M12 9v13\"/><path d=\"M9 22h6\"/>","lighting household floor home furniture"],"lamp-wall-down":["<path d=\"M11 13h6l3 7H8l3-7Z\"/><path d=\"M14 13V8a2 2 0 0 0-2-2H8\"/><path d=\"M4 9h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H4v6Z\"/>","lighting household wall home furniture"],"lamp-wall-up":["<path d=\"M11 4h6l3 7H8l3-7Z\"/><path d=\"M14 11v5a2 2 0 0 1-2 2H8\"/><path d=\"M4 15h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H4v-6Z\"/>","lighting household wall home furniture"],"land-plot":["<path d=\"m12 8 6-3-6-3v10\"/><path d=\"m8 11.99-5.5 3.14a1 1 0 0 0 0 1.74l8.5 4.86a2 2 0 0 0 2 0l8.5-4.86a1 1 0 0 0 0-1.74L16 12\"/><path d=\"m6.49 12.85 11.02 6.3\"/><path d=\"M17.51 12.85 6.5 19.15\"/>","area surface square metres allotment parcel property plane acres measure distance isometric flag golf course hole"],"landmark":["<line x1=\"3\" x2=\"21\" y1=\"22\" y2=\"22\"/><line x1=\"6\" x2=\"6\" y1=\"18\" y2=\"11\"/><line x1=\"10\" x2=\"10\" y1=\"18\" y2=\"11\"/><line x1=\"14\" x2=\"14\" y1=\"18\" y2=\"11\"/><line x1=\"18\" x2=\"18\" y1=\"18\" y2=\"11\"/><polygon points=\"12 2 20 7 4 7\"/>","bank building capitol finance money government institution"],"languages":["<path d=\"m5 8 6 6\"/><path d=\"m4 14 6-6 2-3\"/><path d=\"M2 5h12\"/><path d=\"M7 2h1\"/><path d=\"m22 22-5-10-5 10\"/><path d=\"M14 18h6\"/>","translate"],"laptop":["<path d=\"M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16\"/>","computer screen remote"],"laptop-minimal":["<rect width=\"18\" height=\"12\" x=\"3\" y=\"4\" rx=\"2\" ry=\"2\"/><line x1=\"2\" x2=\"22\" y1=\"20\" y2=\"20\"/>","computer screen remote"],"laptop-minimal-check":["<path d=\"M2 20h20\"/><path d=\"m9 10 2 2 4-4\"/><rect x=\"3\" y=\"4\" width=\"18\" height=\"12\" rx=\"2\"/>","computer screen remote success done todo tick complete task"],"lasso":["<path d=\"M7 22a5 5 0 0 1-2-4\"/><path d=\"M3.3 14A6.8 6.8 0 0 1 2 10c0-4.4 4.5-8 10-8s10 3.6 10 8-4.5 8-10 8a12 12 0 0 1-5-1\"/><path d=\"M5 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4z\"/>","select cursor"],"lasso-select":["<path d=\"M7 22a5 5 0 0 1-2-4\"/><path d=\"M7 16.93c.96.43 1.96.74 2.99.91\"/><path d=\"M3.34 14A6.8 6.8 0 0 1 2 10c0-4.42 4.48-8 10-8s10 3.58 10 8a7.19 7.19 0 0 1-.33 2\"/><path d=\"M5 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4z\"/><path d=\"M14.33 22h-.09a.35.35 0 0 1-.24-.32v-10a.34.34 0 0 1 .33-.34c.08 0 .15.03.21.08l7.34 6a.33.33 0 0 1-.21.59h-4.49l-2.57 3.85a.35.35 0 0 1-.28.14z\"/>","select cursor"],"laugh":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M18 13a6 6 0 0 1-6 5 6 6 0 0 1-6-5h12Z\"/><line x1=\"9\" x2=\"9.01\" y1=\"9\" y2=\"9\"/><line x1=\"15\" x2=\"15.01\" y1=\"9\" y2=\"9\"/>","emoji face happy good emotion"],"layers":["<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\"/><path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\"/><path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\"/>","stack pile pages sheets paperwork copies copy"],"layers-2":["<path d=\"m16.02 12 5.48 3.13a1 1 0 0 1 0 1.74L13 21.74a2 2 0 0 1-2 0l-8.5-4.87a1 1 0 0 1 0-1.74L7.98 12\"/><path d=\"M13 13.74a2 2 0 0 1-2 0L2.5 8.87a1 1 0 0 1 0-1.74L11 2.26a2 2 0 0 1 2 0l8.5 4.87a1 1 0 0 1 0 1.74Z\"/>","stack pile pages sheets paperwork copies copy duplicate double shortcuts"],"layout-dashboard":["<rect width=\"7\" height=\"9\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"5\" x=\"14\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"9\" x=\"14\" y=\"12\" rx=\"1\"/><rect width=\"7\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\"/>","masonry brick"],"layout-grid":["<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/>","app home start"],"layout-list":["<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/><path d=\"M14 4h7\"/><path d=\"M14 9h7\"/><path d=\"M14 15h7\"/><path d=\"M14 20h7\"/>","todo tasks items pending image photo"],"layout-panel-left":["<rect width=\"7\" height=\"18\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"/>","app home start grid"],"layout-panel-top":["<rect width=\"18\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"/>","window webpage block section grid template structure"],"layout-template":["<rect width=\"18\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"9\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/><rect width=\"5\" height=\"7\" x=\"16\" y=\"14\" rx=\"1\"/>","window webpage block section"],"leaf":["<path d=\"M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z\"/><path d=\"M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12\"/>","sustainability nature energy plant autumn"],"leafy-green":["<path d=\"M2 22c1.25-.987 2.27-1.975 3.9-2.2a5.56 5.56 0 0 1 3.8 1.5 4 4 0 0 0 6.187-2.353 3.5 3.5 0 0 0 3.69-5.116A3.5 3.5 0 0 0 20.95 8 3.5 3.5 0 1 0 16 3.05a3.5 3.5 0 0 0-5.831 1.373 3.5 3.5 0 0 0-5.116 3.69 4 4 0 0 0-2.348 6.155C3.499 15.42 4.409 16.712 4.2 18.1 3.926 19.743 3.014 20.732 2 22\"/><path d=\"M2 22 17 7\"/>","salad lettuce vegetable chard cabbage bok choy"],"lectern":["<path d=\"M16 12h3a2 2 0 0 0 1.902-1.38l1.056-3.333A1 1 0 0 0 21 6H3a1 1 0 0 0-.958 1.287l1.056 3.334A2 2 0 0 0 5 12h3\"/><path d=\"M18 6V3a1 1 0 0 0-1-1h-3\"/><rect width=\"8\" height=\"12\" x=\"8\" y=\"10\" rx=\"1\"/>","pulpit podium stand"],"letter-text":["<path d=\"M15 12h6\"/><path d=\"M15 6h6\"/><path d=\"m3 13 3.553-7.724a.5.5 0 0 1 .894 0L11 13\"/><path d=\"M3 18h18\"/><path d=\"M4 11h6\"/>","drop cap text format typography letter font size"],"library":["<path d=\"m16 6 4 14\"/><path d=\"M12 6v14\"/><path d=\"M8 8v12\"/><path d=\"M4 4v16\"/>","books reading written authors stories fiction novels information knowledge education high school university college academy learning study research collection vinyl records albums music package"],"library-big":["<rect width=\"8\" height=\"18\" x=\"3\" y=\"3\" rx=\"1\"/><path d=\"M7 3v18\"/><path d=\"M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z\"/>","books reading written authors stories fiction novels information knowledge education high school university college academy learning study research collection vinyl records albums music package"],"life-buoy":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m4.93 4.93 4.24 4.24\"/><path d=\"m14.83 9.17 4.24-4.24\"/><path d=\"m14.83 14.83 4.24 4.24\"/><path d=\"m9.17 14.83-4.24 4.24\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/>","preserver life belt lifesaver help rescue ship ring raft inflatable wheel donut"],"ligature":["<path d=\"M8 20V8c0-2.2 1.8-4 4-4 1.5 0 2.8.8 3.5 2\"/><path d=\"M6 12h4\"/><path d=\"M14 12h2v8\"/><path d=\"M6 20h4\"/><path d=\"M14 20h4\"/>","text font typography alternates alternatives"],"lightbulb":["<path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\"/><path d=\"M9 18h6\"/><path d=\"M10 22h4\"/>","idea bright lights"],"lightbulb-off":["<path d=\"M16.8 11.2c.8-.9 1.2-2 1.2-3.2a6 6 0 0 0-9.3-5\"/><path d=\"m2 2 20 20\"/><path d=\"M6.3 6.3a4.67 4.67 0 0 0 1.2 5.2c.7.7 1.3 1.5 1.5 2.5\"/><path d=\"M9 18h6\"/><path d=\"M10 22h4\"/>","lights"],"link":["<path d=\"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71\"/><path d=\"M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71\"/>","chain url"],"link-2":["<path d=\"M9 17H7A5 5 0 0 1 7 7h2\"/><path d=\"M15 7h2a5 5 0 1 1 0 10h-2\"/><line x1=\"8\" x2=\"16\" y1=\"12\" y2=\"12\"/>","chain url"],"link-2-off":["<path d=\"M9 17H7A5 5 0 0 1 7 7\"/><path d=\"M15 7h2a5 5 0 0 1 4 8\"/><line x1=\"8\" x2=\"12\" y1=\"12\" y2=\"12\"/><line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\"/>","unchain chain"],"linkedin":["<path d=\"M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z\"/><rect width=\"4\" height=\"12\" x=\"2\" y=\"9\"/><circle cx=\"4\" cy=\"4\" r=\"2\"/>","logo social media social"],"list":["<path d=\"M3 12h.01\"/><path d=\"M3 18h.01\"/><path d=\"M3 6h.01\"/><path d=\"M8 12h13\"/><path d=\"M8 18h13\"/><path d=\"M8 6h13\"/>","options"],"list-check":["<path d=\"M11 18H3\"/><path d=\"m15 18 2 2 4-4\"/><path d=\"M16 12H3\"/><path d=\"M16 6H3\"/>","done check tick complete list to-do bom"],"list-checks":["<path d=\"m3 17 2 2 4-4\"/><path d=\"m3 7 2 2 4-4\"/><path d=\"M13 6h8\"/><path d=\"M13 12h8\"/><path d=\"M13 18h8\"/>","todo done check tick complete tasks items pending"],"list-collapse":["<path d=\"m3 10 2.5-2.5L3 5\"/><path d=\"m3 19 2.5-2.5L3 14\"/><path d=\"M10 6h11\"/><path d=\"M10 12h11\"/><path d=\"M10 18h11\"/>","items collapse expand details disclosure show hide toggle accordion more less fold unfold"],"list-end":["<path d=\"M16 12H3\"/><path d=\"M16 6H3\"/><path d=\"M10 18H3\"/><path d=\"M21 6v10a2 2 0 0 1-2 2h-5\"/><path d=\"m16 16-2 2 2 2\"/>","queue bottom end playlist"],"list-filter":["<path d=\"M3 6h18\"/><path d=\"M7 12h10\"/><path d=\"M10 18h4\"/>","options"],"list-filter-plus":["<path d=\"M10 18h4\"/><path d=\"M11 6H3\"/><path d=\"M15 6h6\"/><path d=\"M18 9V3\"/><path d=\"M7 12h8\"/>","filter plus options add"],"list-minus":["<path d=\"M11 12H3\"/><path d=\"M16 6H3\"/><path d=\"M16 18H3\"/><path d=\"M21 12h-6\"/>","playlist remove song subtract delete unqueue"],"list-music":["<path d=\"M21 15V6\"/><path d=\"M18.5 18a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z\"/><path d=\"M12 12H3\"/><path d=\"M16 6H3\"/><path d=\"M12 18H3\"/>","playlist queue music audio playback"],"list-ordered":["<path d=\"M10 12h11\"/><path d=\"M10 18h11\"/><path d=\"M10 6h11\"/><path d=\"M4 10h2\"/><path d=\"M4 6h1v4\"/><path d=\"M6 18H4c0-1 2-2 2-3s-1-1.5-2-1\"/>","number order queue"],"list-plus":["<path d=\"M11 12H3\"/><path d=\"M16 6H3\"/><path d=\"M16 18H3\"/><path d=\"M18 9v6\"/><path d=\"M21 12h-6\"/>","playlist add song track new"],"list-restart":["<path d=\"M21 6H3\"/><path d=\"M7 12H3\"/><path d=\"M7 18H3\"/><path d=\"M12 18a5 5 0 0 0 9-3 4.5 4.5 0 0 0-4.5-4.5c-1.33 0-2.54.54-3.41 1.41L11 14\"/><path d=\"M11 10v4h4\"/>","reset refresh reload playlist replay"],"list-start":["<path d=\"M16 12H3\"/><path d=\"M16 18H3\"/><path d=\"M10 6H3\"/><path d=\"M21 18V8a2 2 0 0 0-2-2h-5\"/><path d=\"m16 8-2-2 2-2\"/>","queue top start next playlist"],"list-todo":["<rect x=\"3\" y=\"5\" width=\"6\" height=\"6\" rx=\"1\"/><path d=\"m3 17 2 2 4-4\"/><path d=\"M13 6h8\"/><path d=\"M13 12h8\"/><path d=\"M13 18h8\"/>","todo done check tick complete tasks items pending"],"list-tree":["<path d=\"M21 12h-8\"/><path d=\"M21 6H8\"/><path d=\"M21 18h-8\"/><path d=\"M3 6v4c0 1.1.9 2 2 2h3\"/><path d=\"M3 10v6c0 1.1.9 2 2 2h3\"/>","tree browser"],"list-video":["<path d=\"M12 12H3\"/><path d=\"M16 6H3\"/><path d=\"M12 18H3\"/><path d=\"m16 12 5 3-5 3v-6Z\"/>","playlist video playback"],"list-x":["<path d=\"M11 12H3\"/><path d=\"M16 6H3\"/><path d=\"M16 18H3\"/><path d=\"m19 10-4 4\"/><path d=\"m15 10 4 4\"/>","playlist subtract remove delete unqueue"],"loader":["<path d=\"M12 2v4\"/><path d=\"m16.2 7.8 2.9-2.9\"/><path d=\"M18 12h4\"/><path d=\"m16.2 16.2 2.9 2.9\"/><path d=\"M12 18v4\"/><path d=\"m4.9 19.1 2.9-2.9\"/><path d=\"M2 12h4\"/><path d=\"m4.9 4.9 2.9 2.9\"/>","loading wait busy progress spinner spinning throbber"],"loader-circle":["<path d=\"M21 12a9 9 0 1 1-6.219-8.56\"/>","loading wait busy progress spinner spinning throbber circle"],"loader-pinwheel":["<path d=\"M22 12a1 1 0 0 1-10 0 1 1 0 0 0-10 0\"/><path d=\"M7 20.7a1 1 0 1 1 5-8.7 1 1 0 1 0 5-8.6\"/><path d=\"M7 3.3a1 1 0 1 1 5 8.6 1 1 0 1 0 5 8.6\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>","loading wait busy progress throbber spinner spinning beach ball frozen freeze"],"locate":["<line x1=\"2\" x2=\"5\" y1=\"12\" y2=\"12\"/><line x1=\"19\" x2=\"22\" y1=\"12\" y2=\"12\"/><line x1=\"12\" x2=\"12\" y1=\"2\" y2=\"5\"/><line x1=\"12\" x2=\"12\" y1=\"19\" y2=\"22\"/><circle cx=\"12\" cy=\"12\" r=\"7\"/>","map gps location cross"],"locate-fixed":["<line x1=\"2\" x2=\"5\" y1=\"12\" y2=\"12\"/><line x1=\"19\" x2=\"22\" y1=\"12\" y2=\"12\"/><line x1=\"12\" x2=\"12\" y1=\"2\" y2=\"5\"/><line x1=\"12\" x2=\"12\" y1=\"19\" y2=\"22\"/><circle cx=\"12\" cy=\"12\" r=\"7\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","map gps location cross"],"locate-off":["<line x1=\"2\" x2=\"5\" y1=\"12\" y2=\"12\"/><line x1=\"19\" x2=\"22\" y1=\"12\" y2=\"12\"/><line x1=\"12\" x2=\"12\" y1=\"2\" y2=\"5\"/><line x1=\"12\" x2=\"12\" y1=\"19\" y2=\"22\"/><path d=\"M7.11 7.11C5.83 8.39 5 10.1 5 12c0 3.87 3.13 7 7 7 1.9 0 3.61-.83 4.89-2.11\"/><path d=\"M18.71 13.96c.19-.63.29-1.29.29-1.96 0-3.87-3.13-7-7-7-.67 0-1.33.1-1.96.29\"/><line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\"/>","map gps location cross"],"lock":["<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\"/><path d=\"M7 11V7a5 5 0 0 1 10 0v4\"/>","security password secure admin"],"lock-keyhole":["<circle cx=\"12\" cy=\"16\" r=\"1\"/><rect x=\"3\" y=\"10\" width=\"18\" height=\"12\" rx=\"2\"/><path d=\"M7 10V7a5 5 0 0 1 10 0v3\"/>","security password secure admin"],"lock-keyhole-open":["<circle cx=\"12\" cy=\"16\" r=\"1\"/><rect width=\"18\" height=\"12\" x=\"3\" y=\"10\" rx=\"2\"/><path d=\"M7 10V7a5 5 0 0 1 9.33-2.5\"/>","security"],"lock-open":["<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\"/><path d=\"M7 11V7a5 5 0 0 1 9.9-1\"/>","security"],"log-in":["<path d=\"M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4\"/><polyline points=\"10 17 15 12 10 7\"/><line x1=\"15\" x2=\"3\" y1=\"12\" y2=\"12\"/>","sign in arrow enter auth"],"log-out":["<path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\"/><polyline points=\"16 17 21 12 16 7\"/><line x1=\"21\" x2=\"9\" y1=\"12\" y2=\"12\"/>","sign out arrow exit auth"],"logs":["<path d=\"M13 12h8\"/><path d=\"M13 18h8\"/><path d=\"M13 6h8\"/><path d=\"M3 12h1\"/><path d=\"M3 18h1\"/><path d=\"M3 6h1\"/><path d=\"M8 12h1\"/><path d=\"M8 18h1\"/><path d=\"M8 6h1\"/>","options list menu order queue tasks logs"],"lollipop":["<circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/><path d=\"M11 11a2 2 0 0 0 4 0 4 4 0 0 0-8 0 6 6 0 0 0 12 0\"/>","lolly candy sugar food sweet dessert spiral"],"luggage":["<path d=\"M6 20a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2\"/><path d=\"M8 18V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v14\"/><path d=\"M10 20h4\"/><circle cx=\"16\" cy=\"20\" r=\"2\"/><circle cx=\"8\" cy=\"20\" r=\"2\"/>","baggage luggage travel suitcase"],"magnet":["<path d=\"m6 15-4-4 6.75-6.77a7.79 7.79 0 0 1 11 11L13 22l-4-4 6.39-6.36a2.14 2.14 0 0 0-3-3L6 15\"/><path d=\"m5 8 4 4\"/><path d=\"m12 15 4 4\"/>","horseshoe lock science snap"],"mail":["<rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"/><path d=\"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7\"/>","email message letter unread"],"mail-check":["<path d=\"M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8\"/><path d=\"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7\"/><path d=\"m16 19 2 2 4-4\"/>","email message letter subscribe delivered success read done todo tick complete task"],"mail-minus":["<path d=\"M22 15V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8\"/><path d=\"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7\"/><path d=\"M16 19h6\"/>","email message letter remove delete"],"mail-open":["<path d=\"M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z\"/><path d=\"m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10\"/>","email message letter read"],"mail-plus":["<path d=\"M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8\"/><path d=\"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7\"/><path d=\"M19 16v6\"/><path d=\"M16 19h6\"/>","email message letter add create new compose"],"mail-question":["<path d=\"M22 10.5V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h12.5\"/><path d=\"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7\"/><path d=\"M18 15.28c.2-.4.5-.8.9-1a2.1 2.1 0 0 1 2.6.4c.3.4.5.8.5 1.3 0 1.3-2 2-2 2\"/><path d=\"M20 22v.01\"/>","email message letter delivery undelivered"],"mail-search":["<path d=\"M22 12.5V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h7.5\"/><path d=\"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7\"/><path d=\"M18 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z\"/><circle cx=\"18\" cy=\"18\" r=\"3\"/><path d=\"m22 22-1.5-1.5\"/>","email message letter search"],"mail-warning":["<path d=\"M22 10.5V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h12.5\"/><path d=\"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7\"/><path d=\"M20 14v4\"/><path d=\"M20 22v.01\"/>","email message letter delivery error exclamation mark"],"mail-x":["<path d=\"M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h9\"/><path d=\"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7\"/><path d=\"m17 17 4 4\"/><path d=\"m21 17-4 4\"/>","email message letter remove delete"],"mailbox":["<path d=\"M22 17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9.5C2 7 4 5 6.5 5H18c2.2 0 4 1.8 4 4v8Z\"/><polyline points=\"15,9 18,9 18,11\"/><path d=\"M6.5 5C9 5 11 7 11 9.5V17a2 2 0 0 1-2 2\"/><line x1=\"6\" x2=\"7\" y1=\"10\" y2=\"10\"/>","emails messages letters mailing list newsletter"],"mails":["<rect width=\"16\" height=\"13\" x=\"6\" y=\"4\" rx=\"2\"/><path d=\"m22 7-7.1 3.78c-.57.3-1.23.3-1.8 0L6 7\"/><path d=\"M2 8v11c0 1.1.9 2 2 2h14\"/>","emails messages letters multiple mailing list newsletter copy"],"map":["<path d=\"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z\"/><path d=\"M15 5.764v15\"/><path d=\"M9 3.236v15\"/>","location navigation travel"],"map-pin":["<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>","location waypoint marker drop"],"map-pin-check":["<path d=\"M19.43 12.935c.357-.967.57-1.955.57-2.935a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0 32.197 32.197 0 0 0 .813-.728\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/><path d=\"m16 18 2 2 4-4\"/>","location waypoint marker drop done tick complete task added"],"map-pin-check-inside":["<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/><path d=\"m9 10 2 2 4-4\"/>","location waypoint marker drop done tick complete task added"],"map-pin-house":["<path d=\"M15 22a1 1 0 0 1-1-1v-4a1 1 0 0 1 .445-.832l3-2a1 1 0 0 1 1.11 0l3 2A1 1 0 0 1 22 17v4a1 1 0 0 1-1 1z\"/><path d=\"M18 10a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 .601.2\"/><path d=\"M18 22v-3\"/><circle cx=\"10\" cy=\"10\" r=\"3\"/>","location waypoint marker drop home living building residence architecture address poi real estate property navigation destination geolocation place landmark"],"map-pin-minus":["<path d=\"M18.977 14C19.6 12.701 20 11.343 20 10a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0 32 32 0 0 0 .824-.738\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/><path d=\"M16 18h6\"/>","location waypoint marker drop delete remove erase"],"map-pin-minus-inside":["<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/><path d=\"M9 10h6\"/>","location waypoint marker drop delete remove erase"],"map-pin-off":["<path d=\"M12.75 7.09a3 3 0 0 1 2.16 2.16\"/><path d=\"M17.072 17.072c-1.634 2.17-3.527 3.912-4.471 4.727a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 1.432-4.568\"/><path d=\"m2 2 20 20\"/><path d=\"M8.475 2.818A8 8 0 0 1 20 10c0 1.183-.31 2.377-.81 3.533\"/><path d=\"M9.13 9.13a3 3 0 0 0 3.74 3.74\"/>","location waypoint marker remove"],"map-pin-plus":["<path d=\"M19.914 11.105A7.298 7.298 0 0 0 20 10a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0 32 32 0 0 0 .824-.738\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/><path d=\"M16 18h6\"/><path d=\"M19 15v6\"/>","location waypoint marker drop add create new"],"map-pin-plus-inside":["<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/><path d=\"M12 7v6\"/><path d=\"M9 10h6\"/>","location waypoint marker drop add create new"],"map-pin-x":["<path d=\"M19.752 11.901A7.78 7.78 0 0 0 20 10a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0 19 19 0 0 0 .09-.077\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/><path d=\"m21.5 15.5-5 5\"/><path d=\"m21.5 20.5-5-5\"/>","location waypoint marker drop delete remove erase"],"map-pin-x-inside":["<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/><path d=\"m14.5 7.5-5 5\"/><path d=\"m9.5 7.5 5 5\"/>","location waypoint marker drop delete remove erase"],"map-pinned":["<path d=\"M18 8c0 3.613-3.869 7.429-5.393 8.795a1 1 0 0 1-1.214 0C9.87 15.429 6 11.613 6 8a6 6 0 0 1 12 0\"/><circle cx=\"12\" cy=\"8\" r=\"2\"/><path d=\"M8.714 14h-3.71a1 1 0 0 0-.948.683l-2.004 6A1 1 0 0 0 3 22h18a1 1 0 0 0 .948-1.316l-2-6a1 1 0 0 0-.949-.684h-3.712\"/>","location waypoint marker drop"],"martini":["<path d=\"M8 22h8\"/><path d=\"M12 11v11\"/><path d=\"m19 3-7 8-7-8Z\"/>","cocktail alcohol beverage bar drink glass"],"maximize":["<path d=\"M8 3H5a2 2 0 0 0-2 2v3\"/><path d=\"M21 8V5a2 2 0 0 0-2-2h-3\"/><path d=\"M3 16v3a2 2 0 0 0 2 2h3\"/><path d=\"M16 21h3a2 2 0 0 0 2-2v-3\"/>","fullscreen expand dashed"],"maximize-2":["<polyline points=\"15 3 21 3 21 9\"/><polyline points=\"9 21 3 21 3 15\"/><line x1=\"21\" x2=\"14\" y1=\"3\" y2=\"10\"/><line x1=\"3\" x2=\"10\" y1=\"21\" y2=\"14\"/>","fullscreen arrows expand"],"medal":["<path d=\"M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15\"/><path d=\"M11 12 5.12 2.2\"/><path d=\"m13 12 5.88-9.8\"/><path d=\"M8 7h8\"/><circle cx=\"12\" cy=\"17\" r=\"5\"/><path d=\"M12 18v-2h-.5\"/>","prize sports winner trophy award achievement"],"megaphone":["<path d=\"m3 11 18-5v12L3 14v-3z\"/><path d=\"M11.6 16.8a3 3 0 1 1-5.8-1.6\"/>","advertisement attention alert notification"],"megaphone-off":["<path d=\"M9.26 9.26 3 11v3l14.14 3.14\"/><path d=\"M21 15.34V6l-7.31 2.03\"/><path d=\"M11.6 16.8a3 3 0 1 1-5.8-1.6\"/><line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\"/>","advertisement attention alert notification disable silent"],"meh":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><line x1=\"8\" x2=\"16\" y1=\"15\" y2=\"15\"/><line x1=\"9\" x2=\"9.01\" y1=\"9\" y2=\"9\"/><line x1=\"15\" x2=\"15.01\" y1=\"9\" y2=\"9\"/>","emoji face neutral emotion"],"memory-stick":["<path d=\"M6 19v-3\"/><path d=\"M10 19v-3\"/><path d=\"M14 19v-3\"/><path d=\"M18 19v-3\"/><path d=\"M8 11V9\"/><path d=\"M16 11V9\"/><path d=\"M12 11V9\"/><path d=\"M2 15h20\"/><path d=\"M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1.1a2 2 0 0 0 0 3.837V17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5.1a2 2 0 0 0 0-3.837Z\"/>","ram random access technology computer chip circuit specs capacity gigabytes gb"],"menu":["<line x1=\"4\" x2=\"20\" y1=\"12\" y2=\"12\"/><line x1=\"4\" x2=\"20\" y1=\"6\" y2=\"6\"/><line x1=\"4\" x2=\"20\" y1=\"18\" y2=\"18\"/>","bars navigation hamburger options"],"merge":["<path d=\"m8 6 4-4 4 4\"/><path d=\"M12 2v10.3a4 4 0 0 1-1.172 2.872L4 22\"/><path d=\"m20 22-5-5\"/>","combine join unite"],"message-circle":["<path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22Z\"/>","comment chat conversation dialog feedback speech bubble"],"message-circle-code":["<path d=\"M10 9.5 8 12l2 2.5\"/><path d=\"m14 9.5 2 2.5-2 2.5\"/><path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22z\"/>","comment chat conversation dialog feedback speech bubble code review coding"],"message-circle-dashed":["<path d=\"M13.5 3.1c-.5 0-1-.1-1.5-.1s-1 .1-1.5.1\"/><path d=\"M19.3 6.8a10.45 10.45 0 0 0-2.1-2.1\"/><path d=\"M20.9 13.5c.1-.5.1-1 .1-1.5s-.1-1-.1-1.5\"/><path d=\"M17.2 19.3a10.45 10.45 0 0 0 2.1-2.1\"/><path d=\"M10.5 20.9c.5.1 1 .1 1.5.1s1-.1 1.5-.1\"/><path d=\"M3.5 17.5 2 22l4.5-1.5\"/><path d=\"M3.1 10.5c0 .5-.1 1-.1 1.5s.1 1 .1 1.5\"/><path d=\"M6.8 4.7a10.45 10.45 0 0 0-2.1 2.1\"/>","comment chat conversation dialog feedback speech bubble draft"],"message-circle-heart":["<path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22Z\"/><path d=\"M15.8 9.2a2.5 2.5 0 0 0-3.5 0l-.3.4-.35-.3a2.42 2.42 0 1 0-3.2 3.6l3.6 3.5 3.6-3.5c1.2-1.2 1.1-2.7.2-3.7\"/>","comment chat conversation dialog feedback positive like love interest valentine dating date speech bubble"],"message-circle-more":["<path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22Z\"/><path d=\"M8 12h.01\"/><path d=\"M12 12h.01\"/><path d=\"M16 12h.01\"/>","comment chat conversation dialog feedback speech bubble typing writing responding ellipsis etc et cetera ... \u2026"],"message-circle-off":["<path d=\"M20.5 14.9A9 9 0 0 0 9.1 3.5\"/><path d=\"m2 2 20 20\"/><path d=\"M5.6 5.6C3 8.3 2.2 12.5 4 16l-2 6 6-2c3.4 1.8 7.6 1.1 10.3-1.7\"/>","comment chat conversation dialog feedback speech bubble clear close delete remove cancel silence mute moderate"],"message-circle-plus":["<path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22Z\"/><path d=\"M8 12h8\"/><path d=\"M12 8v8\"/>","comment chat conversation dialog feedback speech bubble add"],"message-circle-question":["<path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22Z\"/><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"/><path d=\"M12 17h.01\"/>","comment chat conversation dialog feedback speech bubble help"],"message-circle-reply":["<path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22Z\"/><path d=\"m10 15-3-3 3-3\"/><path d=\"M7 12h7a2 2 0 0 1 2 2v1\"/>","comment chat conversation dialog feedback speech bubble reply response"],"message-circle-warning":["<path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22Z\"/><path d=\"M12 8v4\"/><path d=\"M12 16h.01\"/>","comment chat conversation dialog feedback speech bubble report abuse offense alert danger caution protected exclamation mark"],"message-circle-x":["<path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22Z\"/><path d=\"m15 9-6 6\"/><path d=\"m9 9 6 6\"/>","comment chat conversation dialog feedback speech bubble clear close delete remove cancel silence mute moderate"],"message-square":["<path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"/>","comment chat conversation dialog feedback speech bubble"],"message-square-code":["<path d=\"M10 7.5 8 10l2 2.5\"/><path d=\"m14 7.5 2 2.5-2 2.5\"/><path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"/>","comment chat conversation dialog feedback speech bubble code review coding"],"message-square-dashed":["<path d=\"M10 17H7l-4 4v-7\"/><path d=\"M14 17h1\"/><path d=\"M14 3h1\"/><path d=\"M19 3a2 2 0 0 1 2 2\"/><path d=\"M21 14v1a2 2 0 0 1-2 2\"/><path d=\"M21 9v1\"/><path d=\"M3 9v1\"/><path d=\"M5 3a2 2 0 0 0-2 2\"/><path d=\"M9 3h1\"/>","comment chat conversation dialog feedback speech bubble draft"],"message-square-diff":["<path d=\"m5 19-2 2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2\"/><path d=\"M9 10h6\"/><path d=\"M12 7v6\"/><path d=\"M9 17h6\"/>","comment chat conversation dialog feedback speech bubble add patch difference plus minus plus-minus math code review coding version control git"],"message-square-dot":["<path d=\"M11.7 3H5a2 2 0 0 0-2 2v16l4-4h12a2 2 0 0 0 2-2v-2.7\"/><circle cx=\"18\" cy=\"6\" r=\"3\"/>","unread unresolved comment chat conversation dialog feedback speech bubble"],"message-square-heart":["<path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"/><path d=\"M14.8 7.5a1.84 1.84 0 0 0-2.6 0l-.2.3-.3-.3a1.84 1.84 0 1 0-2.4 2.8L12 13l2.7-2.7c.9-.9.8-2.1.1-2.8\"/>","comment chat conversation dialog feedback positive like love interest valentine dating date speech bubble"],"message-square-lock":["<path d=\"M19 15v-2a2 2 0 1 0-4 0v2\"/><path d=\"M9 17H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3.5\"/><rect x=\"13\" y=\"15\" width=\"8\" height=\"5\" rx=\"1\"/>","comment chat conversation dialog feedback speech bubble secure encrypted"],"message-square-more":["<path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"/><path d=\"M8 10h.01\"/><path d=\"M12 10h.01\"/><path d=\"M16 10h.01\"/>","comment chat conversation dialog feedback speech bubble typing writing responding ellipsis etc et cetera ... \u2026"],"message-square-off":["<path d=\"M21 15V5a2 2 0 0 0-2-2H9\"/><path d=\"m2 2 20 20\"/><path d=\"M3.6 3.6c-.4.3-.6.8-.6 1.4v16l4-4h10\"/>","comment chat conversation dialog feedback speech bubble clear close delete remove cancel silence mute moderate"],"message-square-plus":["<path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"/><path d=\"M12 7v6\"/><path d=\"M9 10h6\"/>","comment chat conversation dialog feedback speech bubble add"],"message-square-quote":["<path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"/><path d=\"M8 12a2 2 0 0 0 2-2V8H8\"/><path d=\"M14 12a2 2 0 0 0 2-2V8h-2\"/>","comment chat conversation dialog feedback speech bubble blockquote quotation indent reply response"],"message-square-reply":["<path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"/><path d=\"m10 7-3 3 3 3\"/><path d=\"M17 13v-1a2 2 0 0 0-2-2H7\"/>","comment chat conversation dialog feedback speech bubble reply response"],"message-square-share":["<path d=\"M21 12v3a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h7\"/><path d=\"M16 3h5v5\"/><path d=\"m16 8 5-5\"/>","comment chat conversation dialog feedback speech bubble network forward"],"message-square-text":["<path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"/><path d=\"M13 8H7\"/><path d=\"M17 12H7\"/>","comment chat conversation dialog feedback speech bubble"],"message-square-warning":["<path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"/><path d=\"M12 7v2\"/><path d=\"M12 13h.01\"/>","comment chat conversation dialog feedback speech bubble report abuse offense alert danger caution protected exclamation mark"],"message-square-x":["<path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"/><path d=\"m14.5 7.5-5 5\"/><path d=\"m9.5 7.5 5 5\"/>","comment chat conversation dialog feedback speech bubble clear close delete remove cancel silence mute moderate"],"messages-square":["<path d=\"M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z\"/><path d=\"M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1\"/>","comment chat conversation dialog feedback speech bubbles copy multiple"],"mic":["<path d=\"M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z\"/><path d=\"M19 10v2a7 7 0 0 1-14 0v-2\"/><line x1=\"12\" x2=\"12\" y1=\"19\" y2=\"22\"/>","record sound listen radio podcast microphone"],"mic-off":["<line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\"/><path d=\"M18.89 13.23A7.12 7.12 0 0 0 19 12v-2\"/><path d=\"M5 10v2a7 7 0 0 0 12 5\"/><path d=\"M15 9.34V5a3 3 0 0 0-5.68-1.33\"/><path d=\"M9 9v3a3 3 0 0 0 5.12 2.12\"/><line x1=\"12\" x2=\"12\" y1=\"19\" y2=\"22\"/>","record sound mute microphone"],"mic-vocal":["<path d=\"m11 7.601-5.994 8.19a1 1 0 0 0 .1 1.298l.817.818a1 1 0 0 0 1.314.087L15.09 12\"/><path d=\"M16.5 21.174C15.5 20.5 14.372 20 13 20c-2.058 0-3.928 2.356-6 2-2.072-.356-2.775-3.369-1.5-4.5\"/><circle cx=\"16\" cy=\"7\" r=\"5\"/>","lyrics voice listen sound music radio podcast karaoke singing microphone"],"microchip":["<path d=\"M18 12h2\"/><path d=\"M18 16h2\"/><path d=\"M18 20h2\"/><path d=\"M18 4h2\"/><path d=\"M18 8h2\"/><path d=\"M4 12h2\"/><path d=\"M4 16h2\"/><path d=\"M4 20h2\"/><path d=\"M4 4h2\"/><path d=\"M4 8h2\"/><path d=\"M8 2a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2h-1.5c-.276 0-.494.227-.562.495a2 2 0 0 1-3.876 0C9.994 2.227 9.776 2 9.5 2z\"/>","processor cores technology computer chip integrated circuit memory ram specs gpu gigahertz ghz"],"microscope":["<path d=\"M6 18h8\"/><path d=\"M3 22h18\"/><path d=\"M14 22a7 7 0 1 0 0-14h-1\"/><path d=\"M9 14h2\"/><path d=\"M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z\"/><path d=\"M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3\"/>","medical education science imaging research"],"microwave":["<rect width=\"20\" height=\"15\" x=\"2\" y=\"4\" rx=\"2\"/><rect width=\"8\" height=\"7\" x=\"6\" y=\"8\" rx=\"1\"/><path d=\"M18 8v7\"/><path d=\"M6 19v2\"/><path d=\"M18 19v2\"/>","oven cooker toaster oven bake"],"milestone":["<path d=\"M12 13v8\"/><path d=\"M12 3v3\"/><path d=\"M4 6a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h13a2 2 0 0 0 1.152-.365l3.424-2.317a1 1 0 0 0 0-1.635l-3.424-2.318A2 2 0 0 0 17 6z\"/>","signpost direction right east forward version control waypoint"],"milk":["<path d=\"M8 2h8\"/><path d=\"M9 2v2.789a4 4 0 0 1-.672 2.219l-.656.984A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.789a4 4 0 0 0-.672-2.219l-.656-.984A4 4 0 0 1 15 4.788V2\"/><path d=\"M7 15a6.472 6.472 0 0 1 5 0 6.47 6.47 0 0 0 5 0\"/>","lactose bottle beverage drink water diet"],"milk-off":["<path d=\"M8 2h8\"/><path d=\"M9 2v1.343M15 2v2.789a4 4 0 0 0 .672 2.219l.656.984a4 4 0 0 1 .672 2.22v1.131M7.8 7.8l-.128.192A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-3\"/><path d=\"M7 15a6.47 6.47 0 0 1 5 0 6.472 6.472 0 0 0 3.435.435\"/><line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\"/>","lactose free bottle beverage drink water allergy intolerance diet"],"minimize":["<path d=\"M8 3v3a2 2 0 0 1-2 2H3\"/><path d=\"M21 8h-3a2 2 0 0 1-2-2V3\"/><path d=\"M3 16h3a2 2 0 0 1 2 2v3\"/><path d=\"M16 21v-3a2 2 0 0 1 2-2h3\"/>","exit fullscreen close shrink"],"minimize-2":["<polyline points=\"4 14 10 14 10 20\"/><polyline points=\"20 10 14 10 14 4\"/><line x1=\"14\" x2=\"21\" y1=\"10\" y2=\"3\"/><line x1=\"3\" x2=\"10\" y1=\"21\" y2=\"14\"/>","exit fullscreen arrows close shrink"],"minus":["<path d=\"M5 12h14\"/>","subtract remove decrease decrement reduce negative calculate line divider separator horizontal rule hr html markup markdown --- toolbar operator code coding minimum downgrade"],"monitor":["<rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"/><line x1=\"8\" x2=\"16\" y1=\"21\" y2=\"21\"/><line x1=\"12\" x2=\"12\" y1=\"17\" y2=\"21\"/>","tv screen display virtual machine vm"],"monitor-check":["<path d=\"m9 10 2 2 4-4\"/><rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"/><path d=\"M12 17v4\"/><path d=\"M8 21h8\"/>","tv screen display desktop running active virtual machine vm"],"monitor-cog":["<path d=\"M12 17v4\"/><path d=\"m15.2 4.9-.9-.4\"/><path d=\"m15.2 7.1-.9.4\"/><path d=\"m16.9 3.2-.4-.9\"/><path d=\"m16.9 8.8-.4.9\"/><path d=\"m19.5 2.3-.4.9\"/><path d=\"m19.5 9.7-.4-.9\"/><path d=\"m21.7 4.5-.9.4\"/><path d=\"m21.7 7.5-.9-.4\"/><path d=\"M22 13v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7\"/><path d=\"M8 21h8\"/><circle cx=\"18\" cy=\"6\" r=\"3\"/>","tv screen display virtual machine vm executable settings cog edit gear configuration preferences system control panel network computing"],"monitor-dot":["<circle cx=\"19\" cy=\"6\" r=\"3\"/><path d=\"M22 12v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9\"/><path d=\"M12 17v4\"/><path d=\"M8 21h8\"/>","tv screen display desktop running active virtual machine vm"],"monitor-down":["<path d=\"M12 13V7\"/><path d=\"m15 10-3 3-3-3\"/><rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"/><path d=\"M12 17v4\"/><path d=\"M8 21h8\"/>","tv screen display desktop download"],"monitor-off":["<path d=\"M17 17H4a2 2 0 0 1-2-2V5c0-1.5 1-2 1-2\"/><path d=\"M22 15V5a2 2 0 0 0-2-2H9\"/><path d=\"M8 21h8\"/><path d=\"M12 17v4\"/><path d=\"m2 2 20 20\"/>","share"],"monitor-pause":["<path d=\"M10 13V7\"/><path d=\"M14 13V7\"/><rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"/><path d=\"M12 17v4\"/><path d=\"M8 21h8\"/>","tv screen display desktop video movie film suspend hibernate boot virtual machine vm"],"monitor-play":["<path d=\"M10 7.75a.75.75 0 0 1 1.142-.638l3.664 2.249a.75.75 0 0 1 0 1.278l-3.664 2.25a.75.75 0 0 1-1.142-.64z\"/><path d=\"M12 17v4\"/><path d=\"M8 21h8\"/><rect x=\"2\" y=\"3\" width=\"20\" height=\"14\" rx=\"2\"/>","tv screen display desktop video movie film running start boot virtual machine vm"],"monitor-smartphone":["<path d=\"M18 8V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h8\"/><path d=\"M10 19v-3.96 3.15\"/><path d=\"M7 19h5\"/><rect width=\"6\" height=\"10\" x=\"16\" y=\"12\" rx=\"2\"/>","smartphone phone cellphone device mobile desktop monitor responsive screens"],"monitor-speaker":["<path d=\"M5.5 20H8\"/><path d=\"M17 9h.01\"/><rect width=\"10\" height=\"16\" x=\"12\" y=\"4\" rx=\"2\"/><path d=\"M8 6H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h4\"/><circle cx=\"17\" cy=\"15\" r=\"1\"/>","devices connect cast"],"monitor-stop":["<path d=\"M12 17v4\"/><path d=\"M8 21h8\"/><rect x=\"2\" y=\"3\" width=\"20\" height=\"14\" rx=\"2\"/><rect x=\"9\" y=\"7\" width=\"6\" height=\"6\" rx=\"1\"/>","tv screen display desktop video movie film stop shutdown virtual machine vm"],"monitor-up":["<path d=\"m9 10 3-3 3 3\"/><path d=\"M12 13V7\"/><rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"/><path d=\"M12 17v4\"/><path d=\"M8 21h8\"/>","tv screen display upload connect remote screen share"],"monitor-x":["<path d=\"m14.5 12.5-5-5\"/><path d=\"m9.5 12.5 5-5\"/><rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"/><path d=\"M12 17v4\"/><path d=\"M8 21h8\"/>","tv screen display desktop virtual machine vm close stop suspend remove delete"],"moon":["<path d=\"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z\"/>","dark night"],"moon-star":["<path d=\"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9\"/><path d=\"M20 3v4\"/><path d=\"M22 5h-4\"/>","dark night star"],"mountain":["<path d=\"m8 3 4 8 5-5 5 15H2L8 3z\"/>","climb hike rock"],"mountain-snow":["<path d=\"m8 3 4 8 5-5 5 15H2L8 3z\"/><path d=\"M4.14 15.08c2.62-1.57 5.24-1.43 7.86.42 2.74 1.94 5.49 2 8.23.19\"/>","alpine climb snow"],"mouse":["<rect x=\"5\" y=\"2\" width=\"14\" height=\"20\" rx=\"7\"/><path d=\"M12 6v4\"/>","device scroll click"],"mouse-off":["<path d=\"M12 6v.343\"/><path d=\"M18.218 18.218A7 7 0 0 1 5 15V9a7 7 0 0 1 .782-3.218\"/><path d=\"M19 13.343V9A7 7 0 0 0 8.56 2.902\"/><path d=\"M22 22 2 2\"/>","device scroll click disabled"],"mouse-pointer":["<path d=\"M12.586 12.586 19 19\"/><path d=\"M3.688 3.037a.497.497 0 0 0-.651.651l6.5 15.999a.501.501 0 0 0 .947-.062l1.569-6.083a2 2 0 0 1 1.448-1.479l6.124-1.579a.5.5 0 0 0 .063-.947z\"/>","click select"],"mouse-pointer-2":["<path d=\"M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z\"/>","click select"],"mouse-pointer-ban":["<path d=\"M2.034 2.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.944L8.204 7.545a1 1 0 0 0-.66.66l-1.066 3.443a.5.5 0 0 1-.944.033z\"/><circle cx=\"16\" cy=\"16\" r=\"6\"/><path d=\"m11.8 11.8 8.4 8.4\"/>","wait busy loading blocked frozen freeze"],"mouse-pointer-click":["<path d=\"M14 4.1 12 6\"/><path d=\"m5.1 8-2.9-.8\"/><path d=\"m6 12-1.9 2\"/><path d=\"M7.2 2.2 8 5.1\"/><path d=\"M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z\"/>","click select"],"move":["<path d=\"M12 2v20\"/><path d=\"m15 19-3 3-3-3\"/><path d=\"m19 9 3 3-3 3\"/><path d=\"M2 12h20\"/><path d=\"m5 9-3 3 3 3\"/><path d=\"m9 5 3-3 3 3\"/>","arrows"],"move-3d":["<path d=\"M5 3v16h16\"/><path d=\"m5 19 6-6\"/><path d=\"m2 6 3-3 3 3\"/><path d=\"m18 16 3 3-3 3\"/>","arrows axis gizmo coordinates transform translate"],"move-diagonal":["<path d=\"M11 19H5v-6\"/><path d=\"M13 5h6v6\"/><path d=\"M19 5 5 19\"/>","double arrow"],"move-diagonal-2":["<path d=\"M19 13v6h-6\"/><path d=\"M5 11V5h6\"/><path d=\"m5 5 14 14\"/>","double arrow"],"move-down":["<path d=\"M8 18L12 22L16 18\"/><path d=\"M12 2V22\"/>","arrow direction downwards south"],"move-down-left":["<path d=\"M11 19H5V13\"/><path d=\"M19 5L5 19\"/>","arrow direction"],"move-down-right":["<path d=\"M19 13V19H13\"/><path d=\"M5 5L19 19\"/>","arrow direction"],"move-horizontal":["<path d=\"m18 8 4 4-4 4\"/><path d=\"M2 12h20\"/><path d=\"m6 8-4 4 4 4\"/>","double arrow"],"move-left":["<path d=\"M6 8L2 12L6 16\"/><path d=\"M2 12H22\"/>","arrow direction back west"],"move-right":["<path d=\"M18 8L22 12L18 16\"/><path d=\"M2 12H22\"/>","arrow direction trend flat east"],"move-up":["<path d=\"M8 6L12 2L16 6\"/><path d=\"M12 2V22\"/>","arrow direction upwards north"],"move-up-left":["<path d=\"M5 11V5H11\"/><path d=\"M5 5L19 19\"/>","arrow direction"],"move-up-right":["<path d=\"M13 5H19V11\"/><path d=\"M19 5L5 19\"/>","arrow direction"],"move-vertical":["<path d=\"M12 2v20\"/><path d=\"m8 18 4 4 4-4\"/><path d=\"m8 6 4-4 4 4\"/>","double arrow"],"music":["<path d=\"M9 18V5l12-2v13\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><circle cx=\"18\" cy=\"16\" r=\"3\"/>","note quaver eighth note"],"music-2":["<circle cx=\"8\" cy=\"18\" r=\"4\"/><path d=\"M12 18V2l7 4\"/>","quaver eighth note note"],"music-3":["<circle cx=\"12\" cy=\"18\" r=\"4\"/><path d=\"M16 18V2\"/>","crotchet minim quarter note half note note"],"music-4":["<path d=\"M9 18V5l12-2v13\"/><path d=\"m9 9 12-2\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><circle cx=\"18\" cy=\"16\" r=\"3\"/>","semiquaver sixteenth note note"],"navigation":["<polygon points=\"3 11 22 2 13 21 11 13 3 11\"/>","location travel"],"navigation-2":["<polygon points=\"12 2 19 21 12 17 5 21 12 2\"/>","location travel"],"navigation-2-off":["<path d=\"M9.31 9.31 5 21l7-4 7 4-1.17-3.17\"/><path d=\"M14.53 8.88 12 2l-1.17 3.17\"/><line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\"/>","location travel"],"navigation-off":["<path d=\"M8.43 8.43 3 11l8 2 2 8 2.57-5.43\"/><path d=\"M17.39 11.73 22 2l-9.73 4.61\"/><line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\"/>","location travel"],"network":["<rect x=\"16\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"2\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"9\" y=\"2\" width=\"6\" height=\"6\" rx=\"1\"/><path d=\"M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3\"/><path d=\"M12 12V8\"/>","tree"],"newspaper":["<path d=\"M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2\"/><path d=\"M18 14h-8\"/><path d=\"M15 18h-5\"/><path d=\"M10 6h8v4h-8V6Z\"/>","news feed home magazine article headline"],"nfc":["<path d=\"M6 8.32a7.43 7.43 0 0 1 0 7.36\"/><path d=\"M9.46 6.21a11.76 11.76 0 0 1 0 11.58\"/><path d=\"M12.91 4.1a15.91 15.91 0 0 1 .01 15.8\"/><path d=\"M16.37 2a20.16 20.16 0 0 1 0 20\"/>","contactless payment near-field communication"],"notebook":["<path d=\"M2 6h4\"/><path d=\"M2 10h4\"/><path d=\"M2 14h4\"/><path d=\"M2 18h4\"/><rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\"/><path d=\"M16 2v20\"/>","notepad notes stationery sketchbook moleskine closure strap band elastic organizer organiser planner diary journal writing written writer reading high school university college academy student study"],"notebook-pen":["<path d=\"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4\"/><path d=\"M2 6h4\"/><path d=\"M2 10h4\"/><path d=\"M2 14h4\"/><path d=\"M2 18h4\"/><path d=\"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/>","pencil notepad notes noted stationery sketchbook organizer organiser planner diary journal writing write written reading high school university college academy student study research homework eraser"],"notebook-tabs":["<path d=\"M2 6h4\"/><path d=\"M2 10h4\"/><path d=\"M2 14h4\"/><path d=\"M2 18h4\"/><rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\"/><path d=\"M15 2v20\"/><path d=\"M15 7h5\"/><path d=\"M15 12h5\"/><path d=\"M15 17h5\"/>","notepad notes people family friends acquaintances contacts details addresses phone numbers directory listing networking alphabetical a-z organizer organiser planner diary stationery"],"notebook-text":["<path d=\"M2 6h4\"/><path d=\"M2 10h4\"/><path d=\"M2 14h4\"/><path d=\"M2 18h4\"/><rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\"/><path d=\"M9.5 8h5\"/><path d=\"M9.5 12H16\"/><path d=\"M9.5 16H14\"/>","notepad notes pages paper stationery sketchbook organizer organiser planner diary journal writing write written reading high school university college academy student study research homework lines"],"notepad-text":["<path d=\"M8 2v4\"/><path d=\"M12 2v4\"/><path d=\"M16 2v4\"/><rect width=\"16\" height=\"18\" x=\"4\" y=\"4\" rx=\"2\"/><path d=\"M8 10h6\"/><path d=\"M8 14h8\"/><path d=\"M8 18h5\"/>","notebook notes pages paper stationery sketchbook organizer organiser planner diary journal writing write written reading high school university college academy student study homework research lines"],"notepad-text-dashed":["<path d=\"M8 2v4\"/><path d=\"M12 2v4\"/><path d=\"M16 2v4\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v2\"/><path d=\"M20 12v2\"/><path d=\"M20 18v2a2 2 0 0 1-2 2h-1\"/><path d=\"M13 22h-2\"/><path d=\"M7 22H6a2 2 0 0 1-2-2v-2\"/><path d=\"M4 14v-2\"/><path d=\"M4 8V6a2 2 0 0 1 2-2h2\"/><path d=\"M8 10h6\"/><path d=\"M8 14h8\"/><path d=\"M8 18h5\"/>","notebook notes pages paper stationery diary journal writing write written draft template lines"],"nut":["<path d=\"M12 4V2\"/><path d=\"M5 10v4a7.004 7.004 0 0 0 5.277 6.787c.412.104.802.292 1.102.592L12 22l.621-.621c.3-.3.69-.488 1.102-.592A7.003 7.003 0 0 0 19 14v-4\"/><path d=\"M12 4C8 4 4.5 6 4 8c-.243.97-.919 1.952-2 3 1.31-.082 1.972-.29 3-1 .54.92.982 1.356 2 2 1.452-.647 1.954-1.098 2.5-2 .595.995 1.151 1.427 2.5 2 1.31-.621 1.862-1.058 2.5-2 .629.977 1.162 1.423 2.5 2 1.209-.548 1.68-.967 2-2 1.032.916 1.683 1.157 3 1-1.297-1.036-1.758-2.03-2-3-.5-2-4-4-8-4Z\"/>","hazelnut acorn food diet"],"nut-off":["<path d=\"M12 4V2\"/><path d=\"M5 10v4a7.004 7.004 0 0 0 5.277 6.787c.412.104.802.292 1.102.592L12 22l.621-.621c.3-.3.69-.488 1.102-.592a7.01 7.01 0 0 0 4.125-2.939\"/><path d=\"M19 10v3.343\"/><path d=\"M12 12c-1.349-.573-1.905-1.005-2.5-2-.546.902-1.048 1.353-2.5 2-1.018-.644-1.46-1.08-2-2-1.028.71-1.69.918-3 1 1.081-1.048 1.757-2.03 2-3 .194-.776.84-1.551 1.79-2.21m11.654 5.997c.887-.457 1.28-.891 1.556-1.787 1.032.916 1.683 1.157 3 1-1.297-1.036-1.758-2.03-2-3-.5-2-4-4-8-4-.74 0-1.461.068-2.15.192\"/><line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\"/>","hazelnut acorn food allergy intolerance diet"],"octagon":["<path d=\"M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z\"/>","stop shape"],"octagon-alert":["<path d=\"M12 16h.01\"/><path d=\"M12 8v4\"/><path d=\"M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z\"/>","warning alert danger exclamation mark"],"octagon-minus":["<path d=\"M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z\"/><path d=\"M8 12h8\"/>","stop forbidden subtract remove decrease reduce - traffic halt restricted"],"octagon-pause":["<path d=\"M10 15V9\"/><path d=\"M14 15V9\"/><path d=\"M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z\"/>","music audio stop"],"octagon-x":["<path d=\"m15 9-6 6\"/><path d=\"M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z\"/><path d=\"m9 9 6 6\"/>","delete stop alert warning times clear math"],"omega":["<path d=\"M3 20h4.5a.5.5 0 0 0 .5-.5v-.282a.52.52 0 0 0-.247-.437 8 8 0 1 1 8.494-.001.52.52 0 0 0-.247.438v.282a.5.5 0 0 0 .5.5H21\"/>","greek symbol mathematics education physics engineering ohms electrical resistance angular frequency dynamical systems astronomy constellations philosophy"],"option":["<path d=\"M3 3h6l6 18h6\"/><path d=\"M14 3h7\"/>","keyboard key mac alt button"],"orbit":["<circle cx=\"12\" cy=\"12\" r=\"3\"/><circle cx=\"19\" cy=\"5\" r=\"2\"/><circle cx=\"5\" cy=\"19\" r=\"2\"/><path d=\"M10.4 21.9a10 10 0 0 0 9.941-15.416\"/><path d=\"M13.5 2.1a10 10 0 0 0-9.841 15.416\"/>","planet space physics satellites moons"],"origami":["<path d=\"M12 12V4a1 1 0 0 1 1-1h6.297a1 1 0 0 1 .651 1.759l-4.696 4.025\"/><path d=\"m12 21-7.414-7.414A2 2 0 0 1 4 12.172V6.415a1.002 1.002 0 0 1 1.707-.707L20 20.009\"/><path d=\"m12.214 3.381 8.414 14.966a1 1 0 0 1-.167 1.199l-1.168 1.163a1 1 0 0 1-.706.291H6.351a1 1 0 0 1-.625-.219L3.25 18.8a1 1 0 0 1 .631-1.781l4.165.027\"/>","paper bird"],"package":["<path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\"/><path d=\"M12 22V12\"/><path d=\"m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7\"/><path d=\"m7.5 4.27 9 5.15\"/>","box container storage sealed delivery undelivered unopened packed archive zip module"],"package-2":["<path d=\"M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z\"/><path d=\"m3 9 2.45-4.9A2 2 0 0 1 7.24 3h9.52a2 2 0 0 1 1.8 1.1L21 9\"/><path d=\"M12 3v6\"/>","box container storage sealed packed unopened undelivered archive zip"],"package-check":["<path d=\"m16 16 2 2 4-4\"/><path d=\"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14\"/><path d=\"m7.5 4.27 9 5.15\"/><polyline points=\"3.29 7 12 12 20.71 7\"/><line x1=\"12\" x2=\"12\" y1=\"22\" y2=\"12\"/>","confirm verified done todo tick complete task delivered"],"package-minus":["<path d=\"M16 16h6\"/><path d=\"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14\"/><path d=\"m7.5 4.27 9 5.15\"/><polyline points=\"3.29 7 12 12 20.71 7\"/><line x1=\"12\" x2=\"12\" y1=\"22\" y2=\"12\"/>","delete remove"],"package-open":["<path d=\"M12 22v-9\"/><path d=\"M15.17 2.21a1.67 1.67 0 0 1 1.63 0L21 4.57a1.93 1.93 0 0 1 0 3.36L8.82 14.79a1.655 1.655 0 0 1-1.64 0L3 12.43a1.93 1.93 0 0 1 0-3.36z\"/><path d=\"M20 13v3.87a2.06 2.06 0 0 1-1.11 1.83l-6 3.08a1.93 1.93 0 0 1-1.78 0l-6-3.08A2.06 2.06 0 0 1 4 16.87V13\"/><path d=\"M21 12.43a1.93 1.93 0 0 0 0-3.36L8.83 2.2a1.64 1.64 0 0 0-1.63 0L3 4.57a1.93 1.93 0 0 0 0 3.36l12.18 6.86a1.636 1.636 0 0 0 1.63 0z\"/>","box container storage unpack unarchive unzip opened delivered"],"package-plus":["<path d=\"M16 16h6\"/><path d=\"M19 13v6\"/><path d=\"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14\"/><path d=\"m7.5 4.27 9 5.15\"/><polyline points=\"3.29 7 12 12 20.71 7\"/><line x1=\"12\" x2=\"12\" y1=\"22\" y2=\"12\"/>","new add create"],"package-search":["<path d=\"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14\"/><path d=\"m7.5 4.27 9 5.15\"/><polyline points=\"3.29 7 12 12 20.71 7\"/><line x1=\"12\" x2=\"12\" y1=\"22\" y2=\"12\"/><circle cx=\"18.5\" cy=\"15.5\" r=\"2.5\"/><path d=\"M20.27 17.27 22 19\"/>","find product process"],"package-x":["<path d=\"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14\"/><path d=\"m7.5 4.27 9 5.15\"/><polyline points=\"3.29 7 12 12 20.71 7\"/><line x1=\"12\" x2=\"12\" y1=\"22\" y2=\"12\"/><path d=\"m17 13 5 5m-5 0 5-5\"/>","delete remove"],"paint-bucket":["<path d=\"m19 11-8-8-8.6 8.6a2 2 0 0 0 0 2.8l5.2 5.2c.8.8 2 .8 2.8 0L19 11Z\"/><path d=\"m5 2 5 5\"/><path d=\"M2 13h15\"/><path d=\"M22 20a2 2 0 1 1-4 0c0-1.6 1.7-2.4 2-4 .3 1.6 2 2.4 2 4Z\"/>","fill paint bucket color colour"],"paint-roller":["<rect width=\"16\" height=\"6\" x=\"2\" y=\"2\" rx=\"2\"/><path d=\"M10 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2\"/><rect width=\"4\" height=\"6\" x=\"8\" y=\"16\" rx=\"1\"/>","brush color colour decoration diy"],"paintbrush":["<path d=\"m14.622 17.897-10.68-2.913\"/><path d=\"M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z\"/><path d=\"M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15\"/>","brush paintbrush design color colour decoration diy"],"paintbrush-vertical":["<path d=\"M10 2v2\"/><path d=\"M14 2v4\"/><path d=\"M17 2a1 1 0 0 1 1 1v9H6V3a1 1 0 0 1 1-1z\"/><path d=\"M6 12a1 1 0 0 0-1 1v1a2 2 0 0 0 2 2h2a1 1 0 0 1 1 1v2.9a2 2 0 1 0 4 0V17a1 1 0 0 1 1-1h2a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1\"/>","brush paintbrush design color colour decoration diy"],"panel-bottom":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 15h18\"/>","drawer dock"],"panel-bottom-close":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 15h18\"/><path d=\"m15 8-3 3-3-3\"/>","drawer dock hide chevron down"],"panel-bottom-dashed":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M14 15h1\"/><path d=\"M19 15h2\"/><path d=\"M3 15h2\"/><path d=\"M9 15h1\"/>","drawer dock show reveal"],"panel-bottom-open":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 15h18\"/><path d=\"m9 10 3-3 3 3\"/>","drawer dock show reveal chevron up"],"panel-left":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/>","primary drawer"],"panel-left-close":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/><path d=\"m16 15-3-3 3-3\"/>","primary drawer hide chevron <"],"panel-left-dashed":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 14v1\"/><path d=\"M9 19v2\"/><path d=\"M9 3v2\"/><path d=\"M9 9v1\"/>","sidebar primary drawer show reveal"],"panel-left-open":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/><path d=\"m14 9 3 3-3 3\"/>","primary drawer show reveal chevron right >"],"panel-right":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M15 3v18\"/>","sidebar secondary drawer"],"panel-right-close":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M15 3v18\"/><path d=\"m8 9 3 3-3 3\"/>","sidebar secondary drawer hide chevron >"],"panel-right-dashed":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M15 14v1\"/><path d=\"M15 19v2\"/><path d=\"M15 3v2\"/><path d=\"M15 9v1\"/>","sidebar secondary drawer show reveal"],"panel-right-open":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M15 3v18\"/><path d=\"m10 15-3-3 3-3\"/>","sidebar secondary drawer show reveal chevron left <"],"panel-top":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 9h18\"/>","drawer browser webpage"],"panel-top-close":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 9h18\"/><path d=\"m9 16 3-3 3 3\"/>","menu bar drawer hide chevron up"],"panel-top-dashed":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M14 9h1\"/><path d=\"M19 9h2\"/><path d=\"M3 9h2\"/><path d=\"M9 9h1\"/>","menu bar drawer show reveal"],"panel-top-open":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 9h18\"/><path d=\"m15 14-3 3-3-3\"/>","menu bar drawer show reveal chevron down"],"panels-left-bottom":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/><path d=\"M9 15h12\"/>","drawers sidebar primary"],"panels-right-bottom":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 15h12\"/><path d=\"M15 3v18\"/>","drawers sidebar secondary"],"panels-top-left":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 9h18\"/><path d=\"M9 21V9\"/>","menu bar sidebar primary drawers window webpage projects overview"],"paperclip":["<path d=\"M13.234 20.252 21 12.3\"/><path d=\"m16 6-8.414 8.586a2 2 0 0 0 0 2.828 2 2 0 0 0 2.828 0l8.414-8.586a4 4 0 0 0 0-5.656 4 4 0 0 0-5.656 0l-8.415 8.585a6 6 0 1 0 8.486 8.486\"/>","attachment file"],"parentheses":["<path d=\"M8 21s-4-3-4-9 4-9 4-9\"/><path d=\"M16 3s4 3 4 9-4 9-4 9\"/>","code token parenthesis parens brackets parameters arguments args input call math formula function ( )"],"parking-meter":["<path d=\"M11 15h2\"/><path d=\"M12 12v3\"/><path d=\"M12 19v3\"/><path d=\"M15.282 19a1 1 0 0 0 .948-.68l2.37-6.988a7 7 0 1 0-13.2 0l2.37 6.988a1 1 0 0 0 .948.68z\"/><path d=\"M9 9a3 3 0 1 1 6 0\"/>","driving car park pay sidewalk pavement"],"party-popper":["<path d=\"M5.8 11.3 2 22l10.7-3.79\"/><path d=\"M4 3h.01\"/><path d=\"M22 8h.01\"/><path d=\"M15 2h.01\"/><path d=\"M22 20h.01\"/><path d=\"m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10\"/><path d=\"m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17\"/><path d=\"m11 2 .33.82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7\"/><path d=\"M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z\"/>","emoji congratulations celebration party tada \ud83c\udf89 \ud83c\udf8a excitement exciting excites confetti"],"pause":["<rect x=\"14\" y=\"4\" width=\"4\" height=\"16\" rx=\"1\"/><rect x=\"6\" y=\"4\" width=\"4\" height=\"16\" rx=\"1\"/>","music stop"],"paw-print":["<circle cx=\"11\" cy=\"4\" r=\"2\"/><circle cx=\"18\" cy=\"8\" r=\"2\"/><circle cx=\"20\" cy=\"16\" r=\"2\"/><path d=\"M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z\"/>","pets vets veterinarian domesticated cat dog bear"],"pc-case":["<rect width=\"14\" height=\"20\" x=\"5\" y=\"2\" rx=\"2\"/><path d=\"M15 14h.01\"/><path d=\"M9 6h6\"/><path d=\"M9 10h6\"/>","computer chassis"],"pen":["<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/>","pencil change create draw writer writing biro ink marker felt tip stationery artist"],"pen-line":["<path d=\"M12 20h9\"/><path d=\"M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z\"/>","pencil change create draw writer writing biro ink marker felt tip stationery artist"],"pen-off":["<path d=\"m10 10-6.157 6.162a2 2 0 0 0-.5.833l-1.322 4.36a.5.5 0 0 0 .622.624l4.358-1.323a2 2 0 0 0 .83-.5L14 13.982\"/><path d=\"m12.829 7.172 4.359-4.346a1 1 0 1 1 3.986 3.986l-4.353 4.353\"/><path d=\"m2 2 20 20\"/>","disabled inactive non-editable locked read-only unmodifiable frozen restricted pencil change create draw writer writing biro ink marker felt tip stationery artist"],"pen-tool":["<path d=\"M15.707 21.293a1 1 0 0 1-1.414 0l-1.586-1.586a1 1 0 0 1 0-1.414l5.586-5.586a1 1 0 0 1 1.414 0l1.586 1.586a1 1 0 0 1 0 1.414z\"/><path d=\"m18 13-1.375-6.874a1 1 0 0 0-.746-.776L3.235 2.028a1 1 0 0 0-1.207 1.207L5.35 15.879a1 1 0 0 0 .776.746L13 18\"/><path d=\"m2.3 2.3 7.286 7.286\"/><circle cx=\"11\" cy=\"11\" r=\"2\"/>","vector drawing path"],"pencil":["<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/><path d=\"m15 5 4 4\"/>","rubber edit create draw sketch draft writer writing stationery artist"],"pencil-line":["<path d=\"M12 20h9\"/><path d=\"M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z\"/><path d=\"m15 5 3 3\"/>","pencil change create draw sketch draft writer writing biro ink marker felt tip stationery artist"],"pencil-off":["<path d=\"m10 10-6.157 6.162a2 2 0 0 0-.5.833l-1.322 4.36a.5.5 0 0 0 .622.624l4.358-1.323a2 2 0 0 0 .83-.5L14 13.982\"/><path d=\"m12.829 7.172 4.359-4.346a1 1 0 1 1 3.986 3.986l-4.353 4.353\"/><path d=\"m15 5 4 4\"/><path d=\"m2 2 20 20\"/>","disabled inactive non-editable locked read-only unmodifiable frozen restricted rubber edit create draw sketch draft writer writing stationery artist"],"pencil-ruler":["<path d=\"M13 7 8.7 2.7a2.41 2.41 0 0 0-3.4 0L2.7 5.3a2.41 2.41 0 0 0 0 3.4L7 13\"/><path d=\"m8 6 2-2\"/><path d=\"m18 16 2-2\"/><path d=\"m17 11 4.3 4.3c.94.94.94 2.46 0 3.4l-2.6 2.6c-.94.94-2.46.94-3.4 0L11 17\"/><path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/><path d=\"m15 5 4 4\"/>","edit create draw sketch draft writer writing stationery artist measurements centimeters cm millimeters mm metre foot feet inches units size length width height dimensions"],"pentagon":["<path d=\"M10.83 2.38a2 2 0 0 1 2.34 0l8 5.74a2 2 0 0 1 .73 2.25l-3.04 9.26a2 2 0 0 1-1.9 1.37H7.04a2 2 0 0 1-1.9-1.37L2.1 10.37a2 2 0 0 1 .73-2.25z\"/>","shape"],"percent":["<line x1=\"19\" x2=\"5\" y1=\"5\" y2=\"19\"/><circle cx=\"6.5\" cy=\"6.5\" r=\"2.5\"/><circle cx=\"17.5\" cy=\"17.5\" r=\"2.5\"/>","percentage modulo modulus remainder % sale discount offer marketing"],"person-standing":["<circle cx=\"12\" cy=\"5\" r=\"1\"/><path d=\"m9 20 3-6 3 6\"/><path d=\"m6 8 6 2 6-2\"/><path d=\"M12 10v4\"/>","people human accessibility stick figure"],"philippine-peso":["<path d=\"M20 11H4\"/><path d=\"M20 7H4\"/><path d=\"M7 21V4a1 1 0 0 1 1-1h4a1 1 0 0 1 0 12H7\"/>","currency peso money php"],"phone":["<path d=\"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z\"/>","call"],"phone-call":["<path d=\"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z\"/><path d=\"M14.05 2a9 9 0 0 1 8 7.94\"/><path d=\"M14.05 6A5 5 0 0 1 18 10\"/>","ring"],"phone-forwarded":["<polyline points=\"18 2 22 6 18 10\"/><line x1=\"14\" x2=\"22\" y1=\"6\" y2=\"6\"/><path d=\"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z\"/>","call"],"phone-incoming":["<polyline points=\"16 2 16 8 22 8\"/><line x1=\"22\" x2=\"16\" y1=\"2\" y2=\"8\"/><path d=\"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z\"/>","call"],"phone-missed":["<line x1=\"22\" x2=\"16\" y1=\"2\" y2=\"8\"/><line x1=\"16\" x2=\"22\" y1=\"2\" y2=\"8\"/><path d=\"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z\"/>","call"],"phone-off":["<path d=\"M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91\"/><line x1=\"22\" x2=\"2\" y1=\"2\" y2=\"22\"/>","call mute"],"phone-outgoing":["<polyline points=\"22 8 22 2 16 2\"/><line x1=\"16\" x2=\"22\" y1=\"8\" y2=\"2\"/><path d=\"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z\"/>","call"],"pi":["<line x1=\"9\" x2=\"9\" y1=\"4\" y2=\"20\"/><path d=\"M4 7c0-1.7 1.3-3 3-3h13\"/><path d=\"M18 20c-1.7 0-3-1.3-3-3V4\"/>","constant code coding programming symbol trigonometry geometry formula"],"piano":["<path d=\"M18.5 8c-1.4 0-2.6-.8-3.2-2A6.87 6.87 0 0 0 2 9v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-8.5C22 9.6 20.4 8 18.5 8\"/><path d=\"M2 14h20\"/><path d=\"M6 14v4\"/><path d=\"M10 14v4\"/><path d=\"M14 14v4\"/><path d=\"M18 14v4\"/>","music audio sound noise notes chord keys octave acoustic instrument play pianist performance concert"],"pickaxe":["<path d=\"M14.531 12.469 6.619 20.38a1 1 0 1 1-3-3l7.912-7.912\"/><path d=\"M15.686 4.314A12.5 12.5 0 0 0 5.461 2.958 1 1 0 0 0 5.58 4.71a22 22 0 0 1 6.318 3.393\"/><path d=\"M17.7 3.7a1 1 0 0 0-1.4 0l-4.6 4.6a1 1 0 0 0 0 1.4l2.6 2.6a1 1 0 0 0 1.4 0l4.6-4.6a1 1 0 0 0 0-1.4z\"/><path d=\"M19.686 8.314a12.501 12.501 0 0 1 1.356 10.225 1 1 0 0 1-1.751-.119 22 22 0 0 0-3.393-6.319\"/>","mining mine land worker extraction labor construction progress advancement crafting building creation"],"picture-in-picture":["<path d=\"M2 10h6V4\"/><path d=\"m2 4 6 6\"/><path d=\"M21 10V7a2 2 0 0 0-2-2h-7\"/><path d=\"M3 14v2a2 2 0 0 0 2 2h3\"/><rect x=\"12\" y=\"14\" width=\"10\" height=\"7\" rx=\"1\"/>","display play video pop out always on top window inset multitask"],"picture-in-picture-2":["<path d=\"M21 9V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h4\"/><rect width=\"10\" height=\"7\" x=\"12\" y=\"13\" rx=\"2\"/>","display play video pop out always on top window inset multitask"],"piggy-bank":["<path d=\"M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z\"/><path d=\"M2 9v1c0 1.1.9 2 2 2h1\"/><path d=\"M16 11h.01\"/>","money savings"],"pilcrow":["<path d=\"M13 4v16\"/><path d=\"M17 4v16\"/><path d=\"M19 4H9.5a4.5 4.5 0 0 0 0 9H13\"/>","paragraph mark paraph blind typography type text prose symbol"],"pilcrow-left":["<path d=\"M14 3v11\"/><path d=\"M14 9h-3a3 3 0 0 1 0-6h9\"/><path d=\"M18 3v11\"/><path d=\"M22 18H2l4-4\"/><path d=\"m6 22-4-4\"/>","direction paragraph mark paraph blind typography type text prose symbol"],"pilcrow-right":["<path d=\"M10 3v11\"/><path d=\"M10 9H7a1 1 0 0 1 0-6h8\"/><path d=\"M14 3v11\"/><path d=\"m18 14 4 4H2\"/><path d=\"m22 18-4 4\"/>","direction paragraph mark paraph blind typography type text prose symbol"],"pill":["<path d=\"m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z\"/><path d=\"m8.5 8.5 7 7\"/>","medicine medication drug prescription tablet pharmacy"],"pill-bottle":["<path d=\"M18 11h-4a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h4\"/><path d=\"M6 7v13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7\"/><rect width=\"16\" height=\"5\" x=\"4\" y=\"2\" rx=\"1\"/>","medicine medication prescription drug supplement vitamin capsule jar container healthcare pharmaceutical tablet"],"pin":["<path d=\"M12 17v5\"/><path d=\"M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z\"/>","save map lock fix"],"pin-off":["<path d=\"M12 17v5\"/><path d=\"M15 9.34V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H7.89\"/><path d=\"m2 2 20 20\"/><path d=\"M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h11\"/>","unpin map unlock unfix unsave remove"],"pipette":["<path d=\"m2 22 1-1h3l9-9\"/><path d=\"M3 21v-3l9-9\"/><path d=\"m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z\"/>","eye dropper color picker lab chemistry"],"pizza":["<path d=\"m12 14-1 1\"/><path d=\"m13.75 18.25-1.25 1.42\"/><path d=\"M17.775 5.654a15.68 15.68 0 0 0-12.121 12.12\"/><path d=\"M18.8 9.3a1 1 0 0 0 2.1 7.7\"/><path d=\"M21.964 20.732a1 1 0 0 1-1.232 1.232l-18-5a1 1 0 0 1-.695-1.232A19.68 19.68 0 0 1 15.732 2.037a1 1 0 0 1 1.232.695z\"/>","pie quiche food"],"plane":["<path d=\"M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z\"/>","plane trip airplane"],"plane-landing":["<path d=\"M2 22h20\"/><path d=\"M3.77 10.77 2 9l2-4.5 1.1.55c.55.28.9.84.9 1.45s.35 1.17.9 1.45L8 8.5l3-6 1.05.53a2 2 0 0 1 1.09 1.52l.72 5.4a2 2 0 0 0 1.09 1.52l4.4 2.2c.42.22.78.55 1.01.96l.6 1.03c.49.88-.06 1.98-1.06 2.1l-1.18.15c-.47.06-.95-.02-1.37-.24L4.29 11.15a2 2 0 0 1-.52-.38Z\"/>","arrival plane trip airplane landing"],"plane-takeoff":["<path d=\"M2 22h20\"/><path d=\"M6.36 17.4 4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.41 2.41 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z\"/>","departure plane trip airplane takeoff"],"play":["<polygon points=\"6 3 20 12 6 21 6 3\"/>","music audio video start run"],"plug":["<path d=\"M12 22v-5\"/><path d=\"M9 8V2\"/><path d=\"M15 8V2\"/><path d=\"M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z\"/>","electricity energy electronics socket outlet"],"plug-2":["<path d=\"M9 2v6\"/><path d=\"M15 2v6\"/><path d=\"M12 17v5\"/><path d=\"M5 8h14\"/><path d=\"M6 11V8h12v3a6 6 0 1 1-12 0Z\"/>","electricity energy socket outlet"],"plug-zap":["<path d=\"M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z\"/><path d=\"m2 22 3-3\"/><path d=\"M7.5 13.5 10 11\"/><path d=\"M10.5 16.5 13 14\"/><path d=\"m18 3-4 4h6l-4 4\"/>","electricity energy electronics charge charging battery connect"],"plus":["<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>","add new increase increment positive calculate toolbar crosshair aim target scope sight reticule maximum upgrade extra +"],"pocket":["<path d=\"M4 3h16a2 2 0 0 1 2 2v6a10 10 0 0 1-10 10A10 10 0 0 1 2 11V5a2 2 0 0 1 2-2z\"/><polyline points=\"8 10 12 14 16 10\"/>","logo save"],"pocket-knife":["<path d=\"M3 2v1c0 1 2 1 2 2S3 6 3 7s2 1 2 2-2 1-2 2 2 1 2 2\"/><path d=\"M18 6h.01\"/><path d=\"M6 18h.01\"/><path d=\"M20.83 8.83a4 4 0 0 0-5.66-5.66l-12 12a4 4 0 1 0 5.66 5.66Z\"/><path d=\"M18 11.66V22a4 4 0 0 0 4-4V6\"/>","swiss army knife penknife multi-tool multitask blade cutter gadget corkscrew"],"podcast":["<path d=\"M16.85 18.58a9 9 0 1 0-9.7 0\"/><path d=\"M8 14a5 5 0 1 1 8 0\"/><circle cx=\"12\" cy=\"11\" r=\"1\"/><path d=\"M13 17a1 1 0 1 0-2 0l.5 4.5a.5.5 0 1 0 1 0Z\"/>","audio music mic talk voice subscribe subscription stream"],"pointer":["<path d=\"M22 14a8 8 0 0 1-8 8\"/><path d=\"M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2\"/><path d=\"M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1\"/><path d=\"M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10\"/><path d=\"M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15\"/>","mouse"],"pointer-off":["<path d=\"M10 4.5V4a2 2 0 0 0-2.41-1.957\"/><path d=\"M13.9 8.4a2 2 0 0 0-1.26-1.295\"/><path d=\"M21.7 16.2A8 8 0 0 0 22 14v-3a2 2 0 1 0-4 0v-1a2 2 0 0 0-3.63-1.158\"/><path d=\"m7 15-1.8-1.8a2 2 0 0 0-2.79 2.86L6 19.7a7.74 7.74 0 0 0 6 2.3h2a8 8 0 0 0 5.657-2.343\"/><path d=\"M6 6v8\"/><path d=\"m2 2 20 20\"/>","mouse"],"popcorn":["<path d=\"M18 8a2 2 0 0 0 0-4 2 2 0 0 0-4 0 2 2 0 0 0-4 0 2 2 0 0 0-4 0 2 2 0 0 0 0 4\"/><path d=\"M10 22 9 8\"/><path d=\"m14 22 1-14\"/><path d=\"M20 8c.5 0 .9.4.8 1l-2.6 12c-.1.5-.7 1-1.2 1H7c-.6 0-1.1-.4-1.2-1L3.2 9c-.1-.6.3-1 .8-1Z\"/>","cinema movies films salted sweet sugar candy snack"],"popsicle":["<path d=\"M18.6 14.4c.8-.8.8-2 0-2.8l-8.1-8.1a4.95 4.95 0 1 0-7.1 7.1l8.1 8.1c.9.7 2.1.7 2.9-.1Z\"/><path d=\"m22 22-5.5-5.5\"/>","ice lolly ice cream sweet food"],"pound-sterling":["<path d=\"M18 7c0-5.333-8-5.333-8 0\"/><path d=\"M10 7v14\"/><path d=\"M6 21h12\"/><path d=\"M6 13h10\"/>","currency money payment"],"power":["<path d=\"M12 2v10\"/><path d=\"M18.4 6.6a9 9 0 1 1-12.77.04\"/>","on off device switch toggle binary boolean reboot restart button keyboard troubleshoot"],"power-off":["<path d=\"M18.36 6.64A9 9 0 0 1 20.77 15\"/><path d=\"M6.16 6.16a9 9 0 1 0 12.68 12.68\"/><path d=\"M12 2v4\"/><path d=\"m2 2 20 20\"/>","on off device switch"],"presentation":["<path d=\"M2 3h20\"/><path d=\"M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3\"/><path d=\"m7 21 5-5 5 5\"/>","screen whiteboard marker pens markers blackboard chalk easel school learning lesson office meeting project planning"],"printer":["<path d=\"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2\"/><path d=\"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6\"/><rect x=\"6\" y=\"14\" width=\"12\" height=\"8\" rx=\"1\"/>","fax office device"],"printer-check":["<path d=\"M13.5 22H7a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v.5\"/><path d=\"m16 19 2 2 4-4\"/><path d=\"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v2\"/><path d=\"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6\"/>","fax office device success printed"],"projector":["<path d=\"M5 7 3 5\"/><path d=\"M9 6V3\"/><path d=\"m13 7 2-2\"/><circle cx=\"9\" cy=\"13\" r=\"3\"/><path d=\"M11.83 12H20a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h2.17\"/><path d=\"M16 16h2\"/>","cinema film movie home video presentation slideshow office meeting project planning"],"proportions":["<rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"/><path d=\"M12 9v11\"/><path d=\"M2 9h13a2 2 0 0 1 2 2v9\"/>","screens sizes rotate rotation adjust aspect ratio 16:9 widescreen 4:3 resolution responsive mobile desktop dimensions monitor orientation portrait landscape"],"puzzle":["<path d=\"M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z\"/>","component module part piece"],"pyramid":["<path d=\"M2.5 16.88a1 1 0 0 1-.32-1.43l9-13.02a1 1 0 0 1 1.64 0l9 13.01a1 1 0 0 1-.32 1.44l-8.51 4.86a2 2 0 0 1-1.98 0Z\"/><path d=\"M12 2v20\"/>","prism triangle triangular hierarchy structure geometry ancient egyptian landmark tourism"],"qr-code":["<rect width=\"5\" height=\"5\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"5\" height=\"5\" x=\"16\" y=\"3\" rx=\"1\"/><rect width=\"5\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\"/><path d=\"M21 16h-3a2 2 0 0 0-2 2v3\"/><path d=\"M21 21v.01\"/><path d=\"M12 7v3a2 2 0 0 1-2 2H7\"/><path d=\"M3 12h.01\"/><path d=\"M12 3h.01\"/><path d=\"M12 16v.01\"/><path d=\"M16 12h1\"/><path d=\"M21 12v.01\"/><path d=\"M12 21v-1\"/>","barcode scan link url information digital"],"quote":["<path d=\"M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z\"/><path d=\"M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z\"/>","quotation"],"rabbit":["<path d=\"M13 16a3 3 0 0 1 2.24 5\"/><path d=\"M18 12h.01\"/><path d=\"M18 21h-8a4 4 0 0 1-4-4 7 7 0 0 1 7-7h.2L9.6 6.4a1 1 0 1 1 2.8-2.8L15.8 7h.2c3.3 0 6 2.7 6 6v1a2 2 0 0 1-2 2h-1a3 3 0 0 0-3 3\"/><path d=\"M20 8.54V4a2 2 0 1 0-4 0v3\"/><path d=\"M7.612 12.524a3 3 0 1 0-1.6 4.3\"/>","animal rodent pet pest bunny hare fast speed hop"],"radar":["<path d=\"M19.07 4.93A10 10 0 0 0 6.99 3.34\"/><path d=\"M4 6h.01\"/><path d=\"M2.29 9.62A10 10 0 1 0 21.31 8.35\"/><path d=\"M16.24 7.76A6 6 0 1 0 8.23 16.67\"/><path d=\"M12 18h.01\"/><path d=\"M17.99 11.66A6 6 0 0 1 15.77 16.67\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"m13.41 10.59 5.66-5.66\"/>","scan sonar detect find locate"],"radiation":["<path d=\"M12 12h.01\"/><path d=\"M7.5 4.2c-.3-.5-.9-.7-1.3-.4C3.9 5.5 2.3 8.1 2 11c-.1.5.4 1 1 1h5c0-1.5.8-2.8 2-3.4-1.1-1.9-2-3.5-2.5-4.4z\"/><path d=\"M21 12c.6 0 1-.4 1-1-.3-2.9-1.8-5.5-4.1-7.1-.4-.3-1.1-.2-1.3.3-.6.9-1.5 2.5-2.6 4.3 1.2.7 2 2 2 3.5h5z\"/><path d=\"M7.5 19.8c-.3.5-.1 1.1.4 1.3 2.6 1.2 5.6 1.2 8.2 0 .5-.2.7-.8.4-1.3-.5-.9-1.4-2.5-2.5-4.3-1.2.7-2.8.7-4 0-1.1 1.8-2 3.4-2.5 4.3z\"/>","radioactive nuclear fallout waste atomic physics particle element molecule"],"radical":["<path d=\"M3 12h3.28a1 1 0 0 1 .948.684l2.298 7.934a.5.5 0 0 0 .96-.044L13.82 4.771A1 1 0 0 1 14.792 4H21\"/>","calculate formula math operator root square symbol"],"radio":["<path d=\"M4.9 19.1C1 15.2 1 8.8 4.9 4.9\"/><path d=\"M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5\"/><path d=\"M19.1 4.9C23 8.8 23 15.1 19.1 19\"/>","signal broadcast connectivity live frequency"],"radio-receiver":["<path d=\"M5 16v2\"/><path d=\"M19 16v2\"/><rect width=\"20\" height=\"8\" x=\"2\" y=\"8\" rx=\"2\"/><path d=\"M18 12h.01\"/>","device music connect"],"radio-tower":["<path d=\"M4.9 16.1C1 12.2 1 5.8 4.9 1.9\"/><path d=\"M7.8 4.7a6.14 6.14 0 0 0-.8 7.5\"/><circle cx=\"12\" cy=\"9\" r=\"2\"/><path d=\"M16.2 4.8c2 2 2.26 5.11.8 7.47\"/><path d=\"M19.1 1.9a9.96 9.96 0 0 1 0 14.1\"/><path d=\"M9.5 18h5\"/><path d=\"m8 22 4-11 4 11\"/>","signal broadcast connectivity live frequency"],"radius":["<path d=\"M20.34 17.52a10 10 0 1 0-2.82 2.82\"/><circle cx=\"19\" cy=\"19\" r=\"2\"/><path d=\"m13.41 13.41 4.18 4.18\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>","shape circle geometry trigonometry radii calculate measure size"],"rail-symbol":["<path d=\"M5 15h14\"/><path d=\"M5 9h14\"/><path d=\"m14 20-5-5 6-6-5-5\"/>","railway train track line"],"rainbow":["<path d=\"M22 17a10 10 0 0 0-20 0\"/><path d=\"M6 17a6 6 0 0 1 12 0\"/><path d=\"M10 17a2 2 0 0 1 4 0\"/>","colors colours spectrum light prism arc clear sunshine"],"rat":["<path d=\"M17 5c0-1.7-1.3-3-3-3s-3 1.3-3 3c0 .8.3 1.5.8 2H11c-3.9 0-7 3.1-7 7c0 2.2 1.8 4 4 4\"/><path d=\"M16.8 3.9c.3-.3.6-.5 1-.7 1.5-.6 3.3.1 3.9 1.6.6 1.5-.1 3.3-1.6 3.9l1.6 2.8c.2.3.2.7.2 1-.2.8-.9 1.2-1.7 1.1 0 0-1.6-.3-2.7-.6H17c-1.7 0-3 1.3-3 3\"/><path d=\"M13.2 18a3 3 0 0 0-2.2-5\"/><path d=\"M13 22H4a2 2 0 0 1 0-4h12\"/><path d=\"M16 9h.01\"/>","mouse mice gerbil rodent pet pest plague disease"],"ratio":["<rect width=\"12\" height=\"20\" x=\"6\" y=\"2\" rx=\"2\"/><rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\"/>","screens sizes rotate rotation adjust aspect ratio proportions 16:9 widescreen 4:3 resolution responsive mobile desktop dimensions monitor orientation portrait landscape"],"receipt":["<path d=\"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z\"/><path d=\"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8\"/><path d=\"M12 17.5v-11\"/>","bill voucher slip check counterfoil currency dollar usd $"],"receipt-cent":["<path d=\"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z\"/><path d=\"M12 6.5v11\"/><path d=\"M15 9.4a4 4 0 1 0 0 5.2\"/>","bill voucher slip check counterfoil currency cents dollar usd $ \u00a2"],"receipt-euro":["<path d=\"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z\"/><path d=\"M8 12h5\"/><path d=\"M16 9.5a4 4 0 1 0 0 5.2\"/>","bill voucher slip check counterfoil currency \u20ac"],"receipt-indian-rupee":["<path d=\"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z\"/><path d=\"M8 7h8\"/><path d=\"M12 17.5 8 15h1a4 4 0 0 0 0-8\"/><path d=\"M8 11h8\"/>","bill voucher slip check counterfoil currency inr \u20b9"],"receipt-japanese-yen":["<path d=\"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z\"/><path d=\"m12 10 3-3\"/><path d=\"m9 7 3 3v7.5\"/><path d=\"M9 11h6\"/><path d=\"M9 15h6\"/>","bill voucher slip check counterfoil currency jpy \u00a5"],"receipt-pound-sterling":["<path d=\"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z\"/><path d=\"M8 13h5\"/><path d=\"M10 17V9.5a2.5 2.5 0 0 1 5 0\"/><path d=\"M8 17h7\"/>","bill voucher slip check counterfoil british currency gbp \u00a3"],"receipt-russian-ruble":["<path d=\"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z\"/><path d=\"M8 15h5\"/><path d=\"M8 11h5a2 2 0 1 0 0-4h-3v10\"/>","bill voucher slip check counterfoil currency rub \u20bd"],"receipt-swiss-franc":["<path d=\"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z\"/><path d=\"M10 17V7h5\"/><path d=\"M10 11h4\"/><path d=\"M8 15h5\"/>","bill voucher slip check counterfoil currency chf \u20a3"],"receipt-text":["<path d=\"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z\"/><path d=\"M14 8H8\"/><path d=\"M16 12H8\"/><path d=\"M13 16H8\"/>","bill voucher slip check counterfoil details small print terms conditions contract"],"rectangle-ellipsis":["<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\"/><path d=\"M12 12h.01\"/><path d=\"M17 12h.01\"/><path d=\"M7 12h.01\"/>","login password authenticate 2fa field fill ellipsis et cetera etc loader loading progress pending throbber menu options operator code spread rest more further extra overflow"],"rectangle-horizontal":["<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\"/>","rectangle aspect ratio 16:9 horizontal shape"],"rectangle-vertical":["<rect width=\"12\" height=\"20\" x=\"6\" y=\"2\" rx=\"2\"/>","rectangle aspect ratio 9:16 vertical shape"],"recycle":["<path d=\"M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.785 1.785 0 0 1-.004-1.784L7.196 9.5\"/><path d=\"M11 19h8.203a1.83 1.83 0 0 0 1.556-.89 1.784 1.784 0 0 0 0-1.775l-1.226-2.12\"/><path d=\"m14 16-3 3 3 3\"/><path d=\"M8.293 13.596 7.196 9.5 3.1 10.598\"/><path d=\"m9.344 5.811 1.093-1.892A1.83 1.83 0 0 1 11.985 3a1.784 1.784 0 0 1 1.546.888l3.943 6.843\"/><path d=\"m13.378 9.633 4.096 1.098 1.097-4.096\"/>","sustainability salvage arrows"],"redo":["<path d=\"M21 7v6h-6\"/><path d=\"M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7\"/>","undo rerun history"],"redo-2":["<path d=\"m15 14 5-5-5-5\"/><path d=\"M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13\"/>","undo rerun history"],"redo-dot":["<circle cx=\"12\" cy=\"17\" r=\"1\"/><path d=\"M21 7v6h-6\"/><path d=\"M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7\"/>","redo history step over forward"],"refresh-ccw":["<path d=\"M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/><path d=\"M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16\"/><path d=\"M16 16h5v5\"/>","arrows rotate reload rerun synchronise synchronize circular cycle"],"refresh-ccw-dot":["<path d=\"M3 2v6h6\"/><path d=\"M21 12A9 9 0 0 0 6 5.3L3 8\"/><path d=\"M21 22v-6h-6\"/><path d=\"M3 12a9 9 0 0 0 15 6.7l3-2.7\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/>","arrows rotate reload synchronise synchronize circular cycle issue code coding version control"],"refresh-cw":["<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"/><path d=\"M8 16H3v5\"/>","rotate reload rerun synchronise synchronize arrows circular cycle"],"refresh-cw-off":["<path d=\"M21 8L18.74 5.74A9.75 9.75 0 0 0 12 3C11 3 10.03 3.16 9.13 3.47\"/><path d=\"M8 16H3v5\"/><path d=\"M3 12C3 9.51 4 7.26 5.64 5.64\"/><path d=\"m3 16 2.26 2.26A9.75 9.75 0 0 0 12 21c2.49 0 4.74-1 6.36-2.64\"/><path d=\"M21 12c0 1-.16 1.97-.47 2.87\"/><path d=\"M21 3v5h-5\"/><path d=\"M22 22 2 2\"/>","rotate reload rerun synchronise synchronize arrows circular cycle cancel no stop error disconnect ignore"],"refrigerator":["<path d=\"M5 6a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6Z\"/><path d=\"M5 10h14\"/><path d=\"M15 7v6\"/>","frigerator fridge freezer cooler icebox chiller cold storage"],"regex":["<path d=\"M17 3v10\"/><path d=\"m12.67 5.5 8.66 5\"/><path d=\"m12.67 10.5 8.66-5\"/><path d=\"M9 17a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2z\"/>","search text code"],"remove-formatting":["<path d=\"M4 7V4h16v3\"/><path d=\"M5 20h6\"/><path d=\"M13 4 8 20\"/><path d=\"m15 15 5 5\"/><path d=\"m20 15-5 5\"/>","text font typography format x remove delete times clear"],"repeat":["<path d=\"m17 2 4 4-4 4\"/><path d=\"M3 11v-1a4 4 0 0 1 4-4h14\"/><path d=\"m7 22-4-4 4-4\"/><path d=\"M21 13v1a4 4 0 0 1-4 4H3\"/>","loop arrows"],"repeat-1":["<path d=\"m17 2 4 4-4 4\"/><path d=\"M3 11v-1a4 4 0 0 1 4-4h14\"/><path d=\"m7 22-4-4 4-4\"/><path d=\"M21 13v1a4 4 0 0 1-4 4H3\"/><path d=\"M11 10h1v4\"/>","replay"],"repeat-2":["<path d=\"m2 9 3-3 3 3\"/><path d=\"M13 18H7a2 2 0 0 1-2-2V6\"/><path d=\"m22 15-3 3-3-3\"/><path d=\"M11 6h6a2 2 0 0 1 2 2v10\"/>","arrows retweet repost share repeat loop"],"replace":["<path d=\"M14 4a2 2 0 0 1 2-2\"/><path d=\"M16 10a2 2 0 0 1-2-2\"/><path d=\"M20 2a2 2 0 0 1 2 2\"/><path d=\"M22 8a2 2 0 0 1-2 2\"/><path d=\"m3 7 3 3 3-3\"/><path d=\"M6 10V5a3 3 0 0 1 3-3h1\"/><rect x=\"2\" y=\"14\" width=\"8\" height=\"8\" rx=\"2\"/>","search substitute swap change"],"replace-all":["<path d=\"M14 14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2\"/><path d=\"M14 4a2 2 0 0 1 2-2\"/><path d=\"M16 10a2 2 0 0 1-2-2\"/><path d=\"M20 14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2\"/><path d=\"M20 2a2 2 0 0 1 2 2\"/><path d=\"M22 8a2 2 0 0 1-2 2\"/><path d=\"m3 7 3 3 3-3\"/><path d=\"M6 10V5a 3 3 0 0 1 3-3h1\"/><rect x=\"2\" y=\"14\" width=\"8\" height=\"8\" rx=\"2\"/>","search substitute swap change"],"reply":["<polyline points=\"9 17 4 12 9 7\"/><path d=\"M20 18v-2a4 4 0 0 0-4-4H4\"/>","email"],"reply-all":["<polyline points=\"7 17 2 12 7 7\"/><polyline points=\"12 17 7 12 12 7\"/><path d=\"M22 18v-2a4 4 0 0 0-4-4H7\"/>","email"],"rewind":["<polygon points=\"11 19 2 12 11 5 11 19\"/><polygon points=\"22 19 13 12 22 5 22 19\"/>","music"],"ribbon":["<path d=\"M12 11.22C11 9.997 10 9 10 8a2 2 0 0 1 4 0c0 1-.998 2.002-2.01 3.22\"/><path d=\"m12 18 2.57-3.5\"/><path d=\"M6.243 9.016a7 7 0 0 1 11.507-.009\"/><path d=\"M9.35 14.53 12 11.22\"/><path d=\"M9.35 14.53C7.728 12.246 6 10.221 6 7a6 5 0 0 1 12 0c-.005 3.22-1.778 5.235-3.43 7.5l3.557 4.527a1 1 0 0 1-.203 1.43l-1.894 1.36a1 1 0 0 1-1.384-.215L12 18l-2.679 3.593a1 1 0 0 1-1.39.213l-1.865-1.353a1 1 0 0 1-.203-1.422z\"/>","awareness strip band tape strap cordon"],"rocket":["<path d=\"M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z\"/><path d=\"m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z\"/><path d=\"M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0\"/><path d=\"M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5\"/>","release boost launch space version"],"rocking-chair":["<polyline points=\"3.5 2 6.5 12.5 18 12.5\"/><line x1=\"9.5\" x2=\"5.5\" y1=\"12.5\" y2=\"20\"/><line x1=\"15\" x2=\"18.5\" y1=\"12.5\" y2=\"20\"/><path d=\"M2.75 18a13 13 0 0 0 18.5 0\"/>","chair furniture seat"],"roller-coaster":["<path d=\"M6 19V5\"/><path d=\"M10 19V6.8\"/><path d=\"M14 19v-7.8\"/><path d=\"M18 5v4\"/><path d=\"M18 19v-6\"/><path d=\"M22 19V9\"/><path d=\"M2 19V9a4 4 0 0 1 4-4c2 0 4 1.33 6 4s4 4 6 4a4 4 0 1 0-3-6.65\"/>","attraction entertainment amusement park theme park funfair"],"rotate-3d":["<path d=\"M16.466 7.5C15.643 4.237 13.952 2 12 2 9.239 2 7 6.477 7 12s2.239 10 5 10c.342 0 .677-.069 1-.2\"/><path d=\"m15.194 13.707 3.814 1.86-1.86 3.814\"/><path d=\"M19 15.57c-1.804.885-4.274 1.43-7 1.43-5.523 0-10-2.239-10-5s4.477-5 10-5c4.838 0 8.873 1.718 9.8 4\"/>","gizmo transform orientation orbit axis"],"rotate-ccw":["<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/>","arrow left counter-clockwise restart reload rerun refresh backup undo"],"rotate-ccw-square":["<path d=\"M20 9V7a2 2 0 0 0-2-2h-6\"/><path d=\"m15 2-3 3 3 3\"/><path d=\"M20 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2\"/>","left counter-clockwise rotate image 90 45 degrees \u00b0"],"rotate-cw":["<path d=\"M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/>","arrow right clockwise refresh reload rerun redo"],"rotate-cw-square":["<path d=\"M12 5H6a2 2 0 0 0-2 2v3\"/><path d=\"m9 8 3-3-3-3\"/><path d=\"M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2\"/>","right clockwise rotate image 90 45 degrees \u00b0"],"route":["<circle cx=\"6\" cy=\"19\" r=\"3\"/><path d=\"M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15\"/><circle cx=\"18\" cy=\"5\" r=\"3\"/>","path journey planner points stops stations"],"route-off":["<circle cx=\"6\" cy=\"19\" r=\"3\"/><path d=\"M9 19h8.5c.4 0 .9-.1 1.3-.2\"/><path d=\"M5.2 5.2A3.5 3.53 0 0 0 6.5 12H12\"/><path d=\"m2 2 20 20\"/><path d=\"M21 15.3a3.5 3.5 0 0 0-3.3-3.3\"/><path d=\"M15 5h-4.3\"/><circle cx=\"18\" cy=\"5\" r=\"3\"/>","path journey planner points stops stations reset clear cancelled closed blocked"],"router":["<rect width=\"20\" height=\"8\" x=\"2\" y=\"14\" rx=\"2\"/><path d=\"M6.01 18H6\"/><path d=\"M10.01 18H10\"/><path d=\"M15 10v4\"/><path d=\"M17.84 7.17a4 4 0 0 0-5.66 0\"/><path d=\"M20.66 4.34a8 8 0 0 0-11.31 0\"/>","computer server cloud"],"rows-2":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 12h18\"/>","lines list queue preview panel paragraphs parallel series split vertical horizontal half center middle even drawer"],"rows-3":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M21 9H3\"/><path d=\"M21 15H3\"/>","lines list queue preview paragraphs parallel series split vertical horizontal half center middle even drawers"],"rows-4":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M21 7.5H3\"/><path d=\"M21 12H3\"/><path d=\"M21 16.5H3\"/>","lines list queue preview paragraphs parallel series split vertical horizontal half center middle even drawers grill"],"rss":["<path d=\"M4 11a9 9 0 0 1 9 9\"/><path d=\"M4 4a16 16 0 0 1 16 16\"/><circle cx=\"5\" cy=\"19\" r=\"1\"/>","feed subscribe news updates notifications content blog articles broadcast syndication reader channels posts publishing digest alert following inbox newsletter weblog podcast"],"ruler":["<path d=\"M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z\"/><path d=\"m14.5 12.5 2-2\"/><path d=\"m11.5 9.5 2-2\"/><path d=\"m8.5 6.5 2-2\"/><path d=\"m17.5 15.5 2-2\"/>","measurements centimeters cm millimeters mm metre foot feet inches units size length width height dimensions depth breadth extent stationery"],"russian-ruble":["<path d=\"M6 11h8a4 4 0 0 0 0-8H9v18\"/><path d=\"M6 15h8\"/>","currency money payment"],"sailboat":["<path d=\"M22 18H2a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4Z\"/><path d=\"M21 14 10 2 3 14h18Z\"/><path d=\"M10 2v16\"/>","ship boat harbor harbour dock"],"salad":["<path d=\"M7 21h10\"/><path d=\"M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z\"/><path d=\"M11.38 12a2.4 2.4 0 0 1-.4-4.77 2.4 2.4 0 0 1 3.2-2.77 2.4 2.4 0 0 1 3.47-.63 2.4 2.4 0 0 1 3.37 3.37 2.4 2.4 0 0 1-1.1 3.7 2.51 2.51 0 0 1 .03 1.1\"/><path d=\"m13 12 4-4\"/><path d=\"M10.9 7.25A3.99 3.99 0 0 0 4 10c0 .73.2 1.41.54 2\"/>","food vegetarian dish restaurant course meal side vegetables health"],"sandwich":["<path d=\"m2.37 11.223 8.372-6.777a2 2 0 0 1 2.516 0l8.371 6.777\"/><path d=\"M21 15a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-5.25\"/><path d=\"M3 15a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h9\"/><path d=\"m6.67 15 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2\"/><rect width=\"20\" height=\"4\" x=\"2\" y=\"11\" rx=\"1\"/>","food snack dish restaurant lunch meal"],"satellite":["<path d=\"M13 7 9 3 5 7l4 4\"/><path d=\"m17 11 4 4-4 4-4-4\"/><path d=\"m8 12 4 4 6-6-4-4Z\"/><path d=\"m16 8 3-3\"/><path d=\"M9 21a6 6 0 0 0-6-6\"/>","space station orbit transmitter"],"satellite-dish":["<path d=\"M4 10a7.31 7.31 0 0 0 10 10Z\"/><path d=\"m9 15 3-3\"/><path d=\"M17 13a6 6 0 0 0-6-6\"/><path d=\"M21 13A10 10 0 0 0 11 3\"/>","antenna receiver dish aerial saucer"],"save":["<path d=\"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z\"/><path d=\"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7\"/><path d=\"M7 3v4a1 1 0 0 0 1 1h7\"/>","floppy disk"],"save-all":["<path d=\"M10 2v3a1 1 0 0 0 1 1h5\"/><path d=\"M18 18v-6a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6\"/><path d=\"M18 22H4a2 2 0 0 1-2-2V6\"/><path d=\"M8 18a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9.172a2 2 0 0 1 1.414.586l2.828 2.828A2 2 0 0 1 22 6.828V16a2 2 0 0 1-2.01 2z\"/>","floppy disks copy"],"save-off":["<path d=\"M13 13H8a1 1 0 0 0-1 1v7\"/><path d=\"M14 8h1\"/><path d=\"M17 21v-4\"/><path d=\"m2 2 20 20\"/><path d=\"M20.41 20.41A2 2 0 0 1 19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 .59-1.41\"/><path d=\"M29.5 11.5s5 5 4 5\"/><path d=\"M9 3h6.2a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V15\"/>","floppy disk unsalvageable"],"scale":["<path d=\"m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z\"/><path d=\"m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z\"/><path d=\"M7 21h10\"/><path d=\"M12 3v18\"/><path d=\"M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2\"/>","balance legal license right rule law"],"scale-3d":["<path d=\"M5 7v11a1 1 0 0 0 1 1h11\"/><path d=\"M5.293 18.707 11 13\"/><circle cx=\"19\" cy=\"19\" r=\"2\"/><circle cx=\"5\" cy=\"5\" r=\"2\"/>","gizmo transform size axis"],"scaling":["<path d=\"M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7\"/><path d=\"M14 15H9v-5\"/><path d=\"M16 3h5v5\"/><path d=\"M21 3 9 15\"/>","scale resize design"],"scan":["<path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/>","qr-code barcode checkout augmented reality ar target surveillance camera lens focus frame select box boundary bounds area square dashed"],"scan-barcode":["<path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/><path d=\"M8 7v10\"/><path d=\"M12 7v10\"/><path d=\"M17 7v10\"/>","checkout till cart transaction purchase buy product packaging retail consumer"],"scan-eye":["<path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/><path d=\"M18.944 12.33a1 1 0 0 0 0-.66 7.5 7.5 0 0 0-13.888 0 1 1 0 0 0 0 .66 7.5 7.5 0 0 0 13.888 0\"/>","preview zoom expand fullscreen gallery image camera watch surveillance retina focus lens biometric identification authentication access login"],"scan-face":["<path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/><path d=\"M8 14s1.5 2 4 2 4-2 4-2\"/><path d=\"M9 9h.01\"/><path d=\"M15 9h.01\"/>","face biometric identification authentication 2fa access login dashed"],"scan-heart":["<path d=\"M11.246 16.657a1 1 0 0 0 1.508 0l3.57-4.101A2.75 2.75 0 1 0 12 9.168a2.75 2.75 0 1 0-4.324 3.388z\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/>","health heart rate pulse monitoring healthiness screening dashed"],"scan-line":["<path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/><path d=\"M7 12h10\"/>","checkout till cart transaction purchase buy product packaging retail consumer qr-code dashed"],"scan-qr-code":["<path d=\"M17 12v4a1 1 0 0 1-1 1h-4\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M17 8V7\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M7 17h.01\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/><rect x=\"7\" y=\"7\" width=\"5\" height=\"5\" rx=\"1\"/>","barcode scan qrcode url information digital scanner"],"scan-search":["<path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"m16 16-1.9-1.9\"/>","preview zoom expand fullscreen gallery image focus lens"],"scan-text":["<path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/><path d=\"M7 8h8\"/><path d=\"M7 12h10\"/><path d=\"M7 16h6\"/>","recognition read translate copy lines"],"school":["<path d=\"M14 22v-4a2 2 0 1 0-4 0v4\"/><path d=\"m18 10 3.447 1.724a1 1 0 0 1 .553.894V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-7.382a1 1 0 0 1 .553-.894L6 10\"/><path d=\"M18 5v17\"/><path d=\"m4 6 7.106-3.553a2 2 0 0 1 1.788 0L20 6\"/><path d=\"M6 5v17\"/><circle cx=\"12\" cy=\"9\" r=\"2\"/>","building education childhood university learning campus scholar student lecture degree course academia study knowledge classroom research diploma graduation professor tutorial homework assignment exam"],"scissors":["<circle cx=\"6\" cy=\"6\" r=\"3\"/><path d=\"M8.12 8.12 12 12\"/><path d=\"M20 4 8.12 15.88\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><path d=\"M14.8 14.8 20 20\"/>","cut snip chop stationery crafts"],"scissors-line-dashed":["<path d=\"M5.42 9.42 8 12\"/><circle cx=\"4\" cy=\"8\" r=\"2\"/><path d=\"m14 6-8.58 8.58\"/><circle cx=\"4\" cy=\"16\" r=\"2\"/><path d=\"M10.8 14.8 14 18\"/><path d=\"M16 12h-2\"/><path d=\"M22 12h-2\"/>","cut here along snip chop stationery crafts instructions diagram"],"screen-share":["<path d=\"M13 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3\"/><path d=\"M8 21h8\"/><path d=\"M12 17v4\"/><path d=\"m17 8 5-5\"/><path d=\"M17 3h5v5\"/>","host desktop monitor"],"screen-share-off":["<path d=\"M13 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3\"/><path d=\"M8 21h8\"/><path d=\"M12 17v4\"/><path d=\"m22 3-5 5\"/><path d=\"m17 3 5 5\"/>","desktop disconnect monitor"],"scroll":["<path d=\"M19 17V5a2 2 0 0 0-2-2H4\"/><path d=\"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3\"/>","paper log scripture document notes parchment list long script story code coding"],"scroll-text":["<path d=\"M15 12h-5\"/><path d=\"M15 8h-5\"/><path d=\"M19 17V5a2 2 0 0 0-2-2H4\"/><path d=\"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3\"/>","paper log scripture document notes parchment list long script story code coding"],"search":["<circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/>","find scan magnifier magnifying glass"],"search-check":["<path d=\"m8 11 2 2 4-4\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/>","find scan magnifier magnifying glass found correct complete tick"],"search-code":["<path d=\"m13 13.5 2-2.5-2-2.5\"/><path d=\"m21 21-4.3-4.3\"/><path d=\"M9 8.5 7 11l2 2.5\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>","find scan magnifier magnifying glass grep chevrons <>"],"search-slash":["<path d=\"m13.5 8.5-5 5\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/>","find scan magnifier magnifying glass stop clear cancel abort /"],"search-x":["<path d=\"m13.5 8.5-5 5\"/><path d=\"m8.5 8.5 5 5\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/>","find scan magnifier magnifying glass stop clear cancel abort"],"section":["<path d=\"M16 5a4 3 0 0 0-8 0c0 4 8 3 8 7a4 3 0 0 1-8 0\"/><path d=\"M8 19a4 3 0 0 0 8 0c0-4-8-3-8-7a4 3 0 0 1 8 0\"/>","mark typography punctuation legal type text prose symbol"],"send":["<path d=\"M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z\"/><path d=\"m21.854 2.147-10.94 10.939\"/>","email message mail paper airplane paper aeroplane submit"],"send-horizontal":["<path d=\"M3.714 3.048a.498.498 0 0 0-.683.627l2.843 7.627a2 2 0 0 1 0 1.396l-2.842 7.627a.498.498 0 0 0 .682.627l18-8.5a.5.5 0 0 0 0-.904z\"/><path d=\"M6 12h16\"/>","email message mail paper airplane paper aeroplane submit"],"send-to-back":["<rect x=\"14\" y=\"14\" width=\"8\" height=\"8\" rx=\"2\"/><rect x=\"2\" y=\"2\" width=\"8\" height=\"8\" rx=\"2\"/><path d=\"M7 14v1a2 2 0 0 0 2 2h1\"/><path d=\"M14 7h1a2 2 0 0 1 2 2v1\"/>","bring send move under back backwards overlap layer order"],"separator-horizontal":["<line x1=\"3\" x2=\"21\" y1=\"12\" y2=\"12\"/><polyline points=\"8 8 12 4 16 8\"/><polyline points=\"16 16 12 20 8 16\"/>","move split"],"separator-vertical":["<line x1=\"12\" x2=\"12\" y1=\"3\" y2=\"21\"/><polyline points=\"8 8 4 12 8 16\"/><polyline points=\"16 16 20 12 16 8\"/>","move split"],"server":["<rect width=\"20\" height=\"8\" x=\"2\" y=\"2\" rx=\"2\" ry=\"2\"/><rect width=\"20\" height=\"8\" x=\"2\" y=\"14\" rx=\"2\" ry=\"2\"/><line x1=\"6\" x2=\"6.01\" y1=\"6\" y2=\"6\"/><line x1=\"6\" x2=\"6.01\" y1=\"18\" y2=\"18\"/>","cloud storage"],"server-cog":["<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M4.5 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-.5\"/><path d=\"M4.5 14H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-.5\"/><path d=\"M6 6h.01\"/><path d=\"M6 18h.01\"/><path d=\"m15.7 13.4-.9-.3\"/><path d=\"m9.2 10.9-.9-.3\"/><path d=\"m10.6 15.7.3-.9\"/><path d=\"m13.6 15.7-.4-1\"/><path d=\"m10.8 9.3-.4-1\"/><path d=\"m8.3 13.6 1-.4\"/><path d=\"m14.7 10.8 1-.4\"/><path d=\"m13.4 8.3-.3.9\"/>","cloud storage computing cog gear"],"server-crash":["<path d=\"M6 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2\"/><path d=\"M6 14H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-2\"/><path d=\"M6 6h.01\"/><path d=\"M6 18h.01\"/><path d=\"m13 6-4 6h6l-4 6\"/>","cloud storage problem error"],"server-off":["<path d=\"M7 2h13a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-5\"/><path d=\"M10 10 2.5 2.5C2 2 2 2.5 2 5v3a2 2 0 0 0 2 2h6z\"/><path d=\"M22 17v-1a2 2 0 0 0-2-2h-1\"/><path d=\"M4 14a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16.5l1-.5.5.5-8-8H4z\"/><path d=\"M6 18h.01\"/><path d=\"m2 2 20 20\"/>","cloud storage"],"settings":["<path d=\"M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","cog edit gear preferences"],"settings-2":["<path d=\"M20 7h-9\"/><path d=\"M14 17H5\"/><circle cx=\"17\" cy=\"17\" r=\"3\"/><circle cx=\"7\" cy=\"7\" r=\"3\"/>","cog edit gear preferences"],"shapes":["<path d=\"M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><circle cx=\"17.5\" cy=\"17.5\" r=\"3.5\"/>","triangle equilateral square circle classification different collection toy blocks learning"],"share":["<path d=\"M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8\"/><polyline points=\"16 6 12 2 8 6\"/><line x1=\"12\" x2=\"12\" y1=\"2\" y2=\"15\"/>","network connections"],"share-2":["<circle cx=\"18\" cy=\"5\" r=\"3\"/><circle cx=\"6\" cy=\"12\" r=\"3\"/><circle cx=\"18\" cy=\"19\" r=\"3\"/><line x1=\"8.59\" x2=\"15.42\" y1=\"13.51\" y2=\"17.49\"/><line x1=\"15.41\" x2=\"8.59\" y1=\"6.51\" y2=\"10.49\"/>","network connections"],"sheet":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><line x1=\"3\" x2=\"21\" y1=\"9\" y2=\"9\"/><line x1=\"3\" x2=\"21\" y1=\"15\" y2=\"15\"/><line x1=\"9\" x2=\"9\" y1=\"9\" y2=\"21\"/><line x1=\"15\" x2=\"15\" y1=\"9\" y2=\"21\"/>","spreadsheets table excel"],"shell":["<path d=\"M14 11a2 2 0 1 1-4 0 4 4 0 0 1 8 0 6 6 0 0 1-12 0 8 8 0 0 1 16 0 10 10 0 1 1-20 0 11.93 11.93 0 0 1 2.42-7.22 2 2 0 1 1 3.16 2.44\"/>","beach sand holiday sealife fossil ammonite biology ocean terminal command line session bash zsh roll wrap chewing gum bubble gum sweet sugar hosepipe carpet string spiral spinner"],"shield":["<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/>","cybersecurity secure safety protection guardian armored armoured defense defence defender block threat prevention antivirus vigilance vigilant detection scan find strength strong tough invincible invincibility"],"shield-alert":["<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"M12 8v4\"/><path d=\"M12 16h.01\"/>","unshielded cybersecurity insecure unsecured safety unsafe protection unprotected guardian unguarded unarmored unarmoured defenseless defenceless undefended defender blocked stopped intercepted interception saved thwarted threat prevention"],"shield-ban":["<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"m4.243 5.21 14.39 12.472\"/>","unshielded cybersecurity insecure unsecured safety unsafe protection unprotected guardian unguarded unarmored unarmoured defenseless defenceless undefended defender blocked stopped intercepted interception saved thwarted threat prevention"],"shield-check":["<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"m9 12 2 2 4-4\"/>","cybersecurity secured safety protection protected guardian guarded armored armoured defense defence defended blocked threat prevention prevented antivirus vigilance vigilant active activated enabled detection scanned"],"shield-ellipsis":["<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"M8 12h.01\"/><path d=\"M12 12h.01\"/><path d=\"M16 12h.01\"/>","cybersecurity securing protecting guarding armoring armouring defending blocking preventing antivirus detecting scanning finding auditing admin verifying crest upgrading loader loading throbber progress dots more"],"shield-half":["<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"M12 22V2\"/>","cybersecurity secure safety protection guardian armored armoured defense defence defender block threat prevention antivirus vigilance vigilant detection scan strength strong tough invincible invincibility invulnerable"],"shield-minus":["<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"M9 12h6\"/>","unshield cybersecurity unsecure unguard unblock antivirus clean clear disinfect patch fix stop cancel remove relax admin crest bravery weakened damaged hit unarm disable deactivate"],"shield-off":["<path d=\"m2 2 20 20\"/><path d=\"M5 5a1 1 0 0 0-1 1v7c0 5 3.5 7.5 7.67 8.94a1 1 0 0 0 .67.01c2.35-.82 4.48-1.97 5.9-3.71\"/><path d=\"M9.309 3.652A12.252 12.252 0 0 0 11.24 2.28a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1v7a9.784 9.784 0 0 1-.08 1.264\"/>","unshielded cybersecurity insecure unsecured safety unsafe protection unprotected guardian unguarded unarmored unarmoured defenseless defenceless undefended defender interception threat prevention unprevented antivirus detection undetected exploit"],"shield-plus":["<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"M9 12h6\"/><path d=\"M12 9v6\"/>","cybersecurity secure safety protection guardian armored armoured defense defence defender block threat prevention antivirus vigilance vigilant detection scan strength strong tough invincible invincibility invulnerable"],"shield-question":["<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"M9.1 9a3 3 0 0 1 5.82 1c0 2-3 3-3 3\"/><path d=\"M12 17h.01\"/>","unshielded cybersecurity insecure unsecured safety unsafe protection unprotected guardian unguarded unarmored unarmoured defenseless defenceless undefended defender threat prevention unprevented antivirus vigilance vigilant detection undetected"],"shield-x":["<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"m14.5 9.5-5 5\"/><path d=\"m9.5 9.5 5 5\"/>","unshielded cybersecurity insecure unsecured safety unsafe protection unprotected guardian unguarded unarmored unarmoured defenseless defenceless undefended defender blocked stopped intercepted interception saved thwarted threat prevention"],"ship":["<path d=\"M12 10.189V14\"/><path d=\"M12 2v3\"/><path d=\"M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6\"/><path d=\"M19.38 20A11.6 11.6 0 0 0 21 14l-8.188-3.639a2 2 0 0 0-1.624 0L3 14a11.6 11.6 0 0 0 2.81 7.76\"/><path d=\"M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\"/>","boat knots nautical mile maritime sailing yacht cruise ocean liner tanker vessel navy trip"],"ship-wheel":["<circle cx=\"12\" cy=\"12\" r=\"8\"/><path d=\"M12 2v7.5\"/><path d=\"m19 5-5.23 5.23\"/><path d=\"M22 12h-7.5\"/><path d=\"m19 19-5.23-5.23\"/><path d=\"M12 14.5V22\"/><path d=\"M10.23 13.77 5 19\"/><path d=\"M9.5 12H2\"/><path d=\"M10.23 10.23 5 5\"/><circle cx=\"12\" cy=\"12\" r=\"2.5\"/>","steering rudder boat knots nautical mile maritime sailing yacht cruise ocean liner tanker vessel navy trip"],"shirt":["<path d=\"M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z\"/>","t-shirt shopping store clothing clothes"],"shopping-bag":["<path d=\"M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z\"/><path d=\"M3 6h18\"/><path d=\"M16 10a4 4 0 0 1-8 0\"/>","ecommerce cart purchase store"],"shopping-basket":["<path d=\"m15 11-1 9\"/><path d=\"m19 11-4-7\"/><path d=\"M2 11h20\"/><path d=\"m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4\"/><path d=\"M4.5 15.5h15\"/><path d=\"m5 11 4-7\"/><path d=\"m9 11 1 9\"/>","cart e-commerce store purchase products items ingredients"],"shopping-cart":["<circle cx=\"8\" cy=\"21\" r=\"1\"/><circle cx=\"19\" cy=\"21\" r=\"1\"/><path d=\"M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12\"/>","trolley cart basket e-commerce store purchase products items ingredients"],"shovel":["<path d=\"M2 22v-5l5-5 5 5-5 5z\"/><path d=\"M9.5 14.5 16 8\"/><path d=\"m17 2 5 5-.5.5a3.53 3.53 0 0 1-5 0s0 0 0 0a3.53 3.53 0 0 1 0-5L17 2\"/>","dig spade treasure"],"shower-head":["<path d=\"m4 4 2.5 2.5\"/><path d=\"M13.5 6.5a4.95 4.95 0 0 0-7 7\"/><path d=\"M15 5 5 15\"/><path d=\"M14 17v.01\"/><path d=\"M10 16v.01\"/><path d=\"M13 13v.01\"/><path d=\"M16 10v.01\"/><path d=\"M11 20v.01\"/><path d=\"M17 14v.01\"/><path d=\"M20 11v.01\"/>","shower bath bathroom amenities services"],"shrink":["<path d=\"m15 15 6 6m-6-6v4.8m0-4.8h4.8\"/><path d=\"M9 19.8V15m0 0H4.2M9 15l-6 6\"/><path d=\"M15 4.2V9m0 0h4.8M15 9l6-6\"/><path d=\"M9 4.2V9m0 0H4.2M9 9 3 3\"/>","scale fullscreen"],"shrub":["<path d=\"M12 22v-7l-2-2\"/><path d=\"M17 8v.8A6 6 0 0 1 13.8 20H10A6.5 6.5 0 0 1 7 8a5 5 0 0 1 10 0Z\"/><path d=\"m14 14-2 2\"/>","forest undergrowth park nature"],"shuffle":["<path d=\"m18 14 4 4-4 4\"/><path d=\"m18 2 4 4-4 4\"/><path d=\"M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22\"/><path d=\"M2 6h1.972a4 4 0 0 1 3.6 2.2\"/><path d=\"M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45\"/>","music random reorder"],"sigma":["<path d=\"M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2\"/>","sum calculate formula math enumeration enumerate"],"signal":["<path d=\"M2 20h.01\"/><path d=\"M7 20v-4\"/><path d=\"M12 20v-8\"/><path d=\"M17 20V8\"/><path d=\"M22 4v16\"/>","connection wireless gsm phone 2g 3g 4g 5g"],"signal-high":["<path d=\"M2 20h.01\"/><path d=\"M7 20v-4\"/><path d=\"M12 20v-8\"/><path d=\"M17 20V8\"/>","connection wireless gsm phone 2g 3g 4g 5g"],"signal-low":["<path d=\"M2 20h.01\"/><path d=\"M7 20v-4\"/>","connection wireless gsm phone 2g 3g 4g 5g"],"signal-medium":["<path d=\"M2 20h.01\"/><path d=\"M7 20v-4\"/><path d=\"M12 20v-8\"/>","connection wireless gsm phone 2g 3g 4g 5g"],"signal-zero":["<path d=\"M2 20h.01\"/>","connection wireless gsm phone 2g 3g 4g 5g lost"],"signature":["<path d=\"m21 17-2.156-1.868A.5.5 0 0 0 18 15.5v.5a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1c0-2.545-3.991-3.97-8.5-4a1 1 0 0 0 0 5c4.153 0 4.745-11.295 5.708-13.5a2.5 2.5 0 1 1 3.31 3.284\"/><path d=\"M3 21h18\"/>","text format input contract autograph handwriting sign cursive ink scribble authorize personal agreement legal document identity authentic approval verification unique"],"signpost":["<path d=\"M12 13v8\"/><path d=\"M12 3v3\"/><path d=\"M18 6a2 2 0 0 1 1.387.56l2.307 2.22a1 1 0 0 1 0 1.44l-2.307 2.22A2 2 0 0 1 18 13H6a2 2 0 0 1-1.387-.56l-2.306-2.22a1 1 0 0 1 0-1.44l2.306-2.22A2 2 0 0 1 6 6z\"/>","bidirectional left right east west"],"signpost-big":["<path d=\"M10 9H4L2 7l2-2h6\"/><path d=\"M14 5h6l2 2-2 2h-6\"/><path d=\"M10 22V4a2 2 0 1 1 4 0v18\"/><path d=\"M8 22h8\"/>","bidirectional left right east west"],"siren":["<path d=\"M7 18v-6a5 5 0 1 1 10 0v6\"/><path d=\"M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z\"/><path d=\"M21 12h1\"/><path d=\"M18.5 4.5 18 5\"/><path d=\"M2 12h1\"/><path d=\"M12 2v1\"/><path d=\"m4.929 4.929.707.707\"/><path d=\"M12 12v6\"/>","police ambulance emergency security alert alarm light"],"skip-back":["<polygon points=\"19 20 9 12 19 4 19 20\"/><line x1=\"5\" x2=\"5\" y1=\"19\" y2=\"5\"/>","arrow previous music"],"skip-forward":["<polygon points=\"5 4 15 12 5 20 5 4\"/><line x1=\"19\" x2=\"19\" y1=\"5\" y2=\"19\"/>","arrow skip next music"],"skull":["<path d=\"m12.5 17-.5-1-.5 1h1z\"/><path d=\"M15 22a1 1 0 0 0 1-1v-1a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20v1a1 1 0 0 0 1 1z\"/><circle cx=\"15\" cy=\"12\" r=\"1\"/><circle cx=\"9\" cy=\"12\" r=\"1\"/>","death danger bone"],"slack":["<rect width=\"3\" height=\"8\" x=\"13\" y=\"2\" rx=\"1.5\"/><path d=\"M19 8.5V10h1.5A1.5 1.5 0 1 0 19 8.5\"/><rect width=\"3\" height=\"8\" x=\"8\" y=\"14\" rx=\"1.5\"/><path d=\"M5 15.5V14H3.5A1.5 1.5 0 1 0 5 15.5\"/><rect width=\"8\" height=\"3\" x=\"14\" y=\"13\" rx=\"1.5\"/><path d=\"M15.5 19H14v1.5a1.5 1.5 0 1 0 1.5-1.5\"/><rect width=\"8\" height=\"3\" x=\"2\" y=\"8\" rx=\"1.5\"/><path d=\"M8.5 5H10V3.5A1.5 1.5 0 1 0 8.5 5\"/>","logo"],"slash":["<path d=\"M22 2 2 22\"/>","divide division or /"],"slice":["<path d=\"M11 16.586V19a1 1 0 0 1-1 1H2L18.37 3.63a1 1 0 1 1 3 3l-9.663 9.663a1 1 0 0 1-1.414 0L8 14\"/>","cutter scalpel knife"],"sliders-horizontal":["<line x1=\"21\" x2=\"14\" y1=\"4\" y2=\"4\"/><line x1=\"10\" x2=\"3\" y1=\"4\" y2=\"4\"/><line x1=\"21\" x2=\"12\" y1=\"12\" y2=\"12\"/><line x1=\"8\" x2=\"3\" y1=\"12\" y2=\"12\"/><line x1=\"21\" x2=\"16\" y1=\"20\" y2=\"20\"/><line x1=\"12\" x2=\"3\" y1=\"20\" y2=\"20\"/><line x1=\"14\" x2=\"14\" y1=\"2\" y2=\"6\"/><line x1=\"8\" x2=\"8\" y1=\"10\" y2=\"14\"/><line x1=\"16\" x2=\"16\" y1=\"18\" y2=\"22\"/>","settings filters controls"],"sliders-vertical":["<line x1=\"4\" x2=\"4\" y1=\"21\" y2=\"14\"/><line x1=\"4\" x2=\"4\" y1=\"10\" y2=\"3\"/><line x1=\"12\" x2=\"12\" y1=\"21\" y2=\"12\"/><line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"3\"/><line x1=\"20\" x2=\"20\" y1=\"21\" y2=\"16\"/><line x1=\"20\" x2=\"20\" y1=\"12\" y2=\"3\"/><line x1=\"2\" x2=\"6\" y1=\"14\" y2=\"14\"/><line x1=\"10\" x2=\"14\" y1=\"8\" y2=\"8\"/><line x1=\"18\" x2=\"22\" y1=\"16\" y2=\"16\"/>","settings controls"],"smartphone":["<rect width=\"14\" height=\"20\" x=\"5\" y=\"2\" rx=\"2\" ry=\"2\"/><path d=\"M12 18h.01\"/>","phone cellphone device screen"],"smartphone-charging":["<rect width=\"14\" height=\"20\" x=\"5\" y=\"2\" rx=\"2\" ry=\"2\"/><path d=\"M12.667 8 10 12h4l-2.667 4\"/>","phone cellphone device power screen"],"smartphone-nfc":["<rect width=\"7\" height=\"12\" x=\"2\" y=\"6\" rx=\"1\"/><path d=\"M13 8.32a7.43 7.43 0 0 1 0 7.36\"/><path d=\"M16.46 6.21a11.76 11.76 0 0 1 0 11.58\"/><path d=\"M19.91 4.1a15.91 15.91 0 0 1 .01 15.8\"/>","contactless payment near-field communication screen"],"smile":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M8 14s1.5 2 4 2 4-2 4-2\"/><line x1=\"9\" x2=\"9.01\" y1=\"9\" y2=\"9\"/><line x1=\"15\" x2=\"15.01\" y1=\"9\" y2=\"9\"/>","emoji face happy good emotion"],"smile-plus":["<path d=\"M22 11v1a10 10 0 1 1-9-10\"/><path d=\"M8 14s1.5 2 4 2 4-2 4-2\"/><line x1=\"9\" x2=\"9.01\" y1=\"9\" y2=\"9\"/><line x1=\"15\" x2=\"15.01\" y1=\"9\" y2=\"9\"/><path d=\"M16 5h6\"/><path d=\"M19 2v6\"/>","emoji face happy good emotion react reaction add"],"snail":["<path d=\"M2 13a6 6 0 1 0 12 0 4 4 0 1 0-8 0 2 2 0 0 0 4 0\"/><circle cx=\"10\" cy=\"13\" r=\"8\"/><path d=\"M2 21h12c4.4 0 8-3.6 8-8V7a2 2 0 1 0-4 0v6\"/><path d=\"M18 3 19.1 5.2\"/><path d=\"M22 3 20.9 5.2\"/>","animal insect slow speed delicacy spiral"],"snowflake":["<line x1=\"2\" x2=\"22\" y1=\"12\" y2=\"12\"/><line x1=\"12\" x2=\"12\" y1=\"2\" y2=\"22\"/><path d=\"m20 16-4-4 4-4\"/><path d=\"m4 8 4 4-4 4\"/><path d=\"m16 4-4 4-4-4\"/><path d=\"m8 20 4-4 4 4\"/>","cold weather freeze snow winter"],"sofa":["<path d=\"M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3\"/><path d=\"M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z\"/><path d=\"M4 18v2\"/><path d=\"M20 18v2\"/><path d=\"M12 4v9\"/>","armchair furniture leisure lounge loveseat couch"],"soup":["<path d=\"M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z\"/><path d=\"M7 21h10\"/><path d=\"M19.5 12 22 6\"/><path d=\"M16.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.73 1.62\"/><path d=\"M11.25 3c.27.1.8.53.74 1.36-.05.83-.93 1.2-.98 2.02-.06.78.33 1.24.72 1.62\"/><path d=\"M6.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.74 1.62\"/>","food dish restaurant course meal bowl starter"],"space":["<path d=\"M22 17v1c0 .5-.5 1-1 1H3c-.5 0-1-.5-1-1v-1\"/>","text selection letters characters font typography"],"spade":["<path d=\"M5 9c-1.5 1.5-3 3.2-3 5.5A5.5 5.5 0 0 0 7.5 20c1.8 0 3-.5 4.5-2 1.5 1.5 2.7 2 4.5 2a5.5 5.5 0 0 0 5.5-5.5c0-2.3-1.5-4-3-5.5l-7-7-7 7Z\"/><path d=\"M12 18v4\"/>","shape suit playing cards"],"sparkle":["<path d=\"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z\"/>","star effect filter night magic shiny glitter twinkle celebration"],"sparkles":["<path d=\"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z\"/><path d=\"M20 3v4\"/><path d=\"M22 5h-4\"/><path d=\"M4 17v2\"/><path d=\"M5 18H3\"/>","stars effect filter night magic"],"speaker":["<rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\"/><path d=\"M12 6h.01\"/><circle cx=\"12\" cy=\"14\" r=\"4\"/><path d=\"M12 14h.01\"/>","sound audio music tweeter subwoofer bass production producer dj"],"speech":["<path d=\"M8.8 20v-4.1l1.9.2a2.3 2.3 0 0 0 2.164-2.1V8.3A5.37 5.37 0 0 0 2 8.25c0 2.8.656 3.054 1 4.55a5.77 5.77 0 0 1 .029 2.758L2 20\"/><path d=\"M19.8 17.8a7.5 7.5 0 0 0 .003-10.603\"/><path d=\"M17 15a3.5 3.5 0 0 0-.025-4.975\"/>","disability disabled dda human accessibility people sound"],"spell-check":["<path d=\"m6 16 6-12 6 12\"/><path d=\"M8 12h8\"/><path d=\"m16 20 2 2 4-4\"/>","spelling error mistake oversight typo correction code linter a"],"spell-check-2":["<path d=\"m6 16 6-12 6 12\"/><path d=\"M8 12h8\"/><path d=\"M4 21c1.1 0 1.1-1 2.3-1s1.1 1 2.3 1c1.1 0 1.1-1 2.3-1 1.1 0 1.1 1 2.3 1 1.1 0 1.1-1 2.3-1 1.1 0 1.1 1 2.3 1 1.1 0 1.1-1 2.3-1\"/>","spelling error mistake oversight typo correction code linter a"],"spline":["<circle cx=\"19\" cy=\"5\" r=\"2\"/><circle cx=\"5\" cy=\"19\" r=\"2\"/><path d=\"M5 17A12 12 0 0 1 17 5\"/>","path pen tool shape curve draw"],"split":["<path d=\"M16 3h5v5\"/><path d=\"M8 3H3v5\"/><path d=\"M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3\"/><path d=\"m15 9 6-6\"/>","break disband divide separate branch disunite"],"spray-can":["<path d=\"M3 3h.01\"/><path d=\"M7 5h.01\"/><path d=\"M11 7h.01\"/><path d=\"M3 7h.01\"/><path d=\"M7 9h.01\"/><path d=\"M3 11h.01\"/><rect width=\"4\" height=\"4\" x=\"15\" y=\"5\"/><path d=\"m19 9 2 2v10c0 .6-.4 1-1 1h-6c-.6 0-1-.4-1-1V11l2-2\"/><path d=\"m13 14 8-2\"/><path d=\"m13 19 8-2\"/>","paint color graffiti decoration aerosol deodorant shaving foam air freshener"],"sprout":["<path d=\"M7 20h10\"/><path d=\"M10 20c5.5-2.5.8-6.4 3-10\"/><path d=\"M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z\"/><path d=\"M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z\"/>","leaf nature plant"],"square":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/>","rectangle aspect ratio 1:1 shape"],"square-activity":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M17 12h-2l-2 5-2-10-2 5H7\"/>","pulse action motion movement exercise fitness healthcare heart rate monitor vital signs vitals emergency room er intensive care hospital defibrillator earthquake siesmic magnitude richter scale aftershock tremor shockwave audio waveform"],"square-arrow-down":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M12 8v8\"/><path d=\"m8 12 4 4 4-4\"/>","backwards reverse direction south sign keyboard button"],"square-arrow-down-left":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"m16 8-8 8\"/><path d=\"M16 16H8V8\"/>","direction south-west diagonal sign turn keyboard button"],"square-arrow-down-right":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"m8 8 8 8\"/><path d=\"M16 8v8H8\"/>","direction south-east diagonal sign turn keyboard button"],"square-arrow-left":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"m12 8-4 4 4 4\"/><path d=\"M16 12H8\"/>","previous back direction west sign keyboard button <-"],"square-arrow-out-down-left":["<path d=\"M13 21h6a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6\"/><path d=\"m3 21 9-9\"/><path d=\"M9 21H3v-6\"/>","outwards direction south-west diagonal"],"square-arrow-out-down-right":["<path d=\"M21 11V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6\"/><path d=\"m21 21-9-9\"/><path d=\"M21 15v6h-6\"/>","outwards direction south-east diagonal"],"square-arrow-out-up-left":["<path d=\"M13 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6\"/><path d=\"m3 3 9 9\"/><path d=\"M3 9V3h6\"/>","outwards direction north-west diagonal"],"square-arrow-out-up-right":["<path d=\"M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6\"/><path d=\"m21 3-9 9\"/><path d=\"M15 3h6v6\"/>","outwards direction north-east diagonal share open external link"],"square-arrow-right":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M8 12h8\"/><path d=\"m12 16 4-4-4-4\"/>","next forward direction west sign keyboard button ->"],"square-arrow-up":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"m16 12-4-4-4 4\"/><path d=\"M12 16V8\"/>","forward direction north sign keyboard button"],"square-arrow-up-left":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M8 16V8h8\"/><path d=\"M16 16 8 8\"/>","direction north-west diagonal sign keyboard button"],"square-arrow-up-right":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M8 8h8v8\"/><path d=\"m8 16 8-8\"/>","direction north-east diagonal sign keyboard button share"],"square-asterisk":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M12 8v8\"/><path d=\"m8.5 14 7-4\"/><path d=\"m8.5 10 7 4\"/>","password secret access key multiply multiplication glob pattern wildcard *"],"square-bottom-dashed-scissors":["<path d=\"M4 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2\"/><path d=\"M10 22H8\"/><path d=\"M16 22h-2\"/><circle cx=\"8\" cy=\"8\" r=\"2\"/><path d=\"M9.414 9.414 12 12\"/><path d=\"M14.8 14.8 18 18\"/><circle cx=\"8\" cy=\"16\" r=\"2\"/><path d=\"m18 6-8.586 8.586\"/>","cut snippet chop stationery crafts"],"square-chart-gantt":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 8h7\"/><path d=\"M8 12h6\"/><path d=\"M11 16h5\"/>","projects manage overview roadmap plan intentions timeline deadline date event range period productivity work agile code coding toolbar button"],"square-check":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"m9 12 2 2 4-4\"/>","done todo tick complete task"],"square-check-big":["<path d=\"M21 10.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.5\"/><path d=\"m9 11 3 3L22 4\"/>","done todo tick complete task"],"square-chevron-down":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"m16 10-4 4-4-4\"/>","back menu panel"],"square-chevron-left":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"m14 16-4-4 4-4\"/>","back previous less than fewer menu panel button keyboard <"],"square-chevron-right":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"m10 8 4 4-4 4\"/>","forward next more than greater menu panel code coding command line terminal prompt shell console >"],"square-chevron-up":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"m8 14 4-4 4 4\"/>","caret keyboard button mac control ctrl superscript exponential power ahead menu panel ^"],"square-code":["<path d=\"M10 9.5 8 12l2 2.5\"/><path d=\"m14 9.5 2 2.5-2 2.5\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/>","gist source programming html xml coding"],"square-dashed":["<path d=\"M5 3a2 2 0 0 0-2 2\"/><path d=\"M19 3a2 2 0 0 1 2 2\"/><path d=\"M21 19a2 2 0 0 1-2 2\"/><path d=\"M5 21a2 2 0 0 1-2-2\"/><path d=\"M9 3h1\"/><path d=\"M9 21h1\"/><path d=\"M14 3h1\"/><path d=\"M14 21h1\"/><path d=\"M3 9v1\"/><path d=\"M21 9v1\"/><path d=\"M3 14v1\"/><path d=\"M21 14v1\"/>","selection square rectangular marquee tool dashed box"],"square-dashed-bottom":["<path d=\"M5 21a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2\"/><path d=\"M9 21h1\"/><path d=\"M14 21h1\"/>","rectangle aspect ratio 1:1 shape snippet code coding"],"square-dashed-bottom-code":["<path d=\"M10 9.5 8 12l2 2.5\"/><path d=\"M14 21h1\"/><path d=\"m14 9.5 2 2.5-2 2.5\"/><path d=\"M5 21a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2\"/><path d=\"M9 21h1\"/>","rectangle aspect ratio 1:1 shape snippet code coding"],"square-dashed-kanban":["<path d=\"M8 7v7\"/><path d=\"M12 7v4\"/><path d=\"M16 7v9\"/><path d=\"M5 3a2 2 0 0 0-2 2\"/><path d=\"M9 3h1\"/><path d=\"M14 3h1\"/><path d=\"M19 3a2 2 0 0 1 2 2\"/><path d=\"M21 9v1\"/><path d=\"M21 14v1\"/><path d=\"M21 19a2 2 0 0 1-2 2\"/><path d=\"M14 21h1\"/><path d=\"M9 21h1\"/><path d=\"M5 21a2 2 0 0 1-2-2\"/><path d=\"M3 14v1\"/><path d=\"M3 9v1\"/>","projects manage overview board tickets issues roadmap plan intentions productivity work agile draft template boilerplate code coding"],"square-dashed-mouse-pointer":["<path d=\"M12.034 12.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.943l-3.444 1.068a1 1 0 0 0-.66.66l-1.067 3.443a.5.5 0 0 1-.943.033z\"/><path d=\"M5 3a2 2 0 0 0-2 2\"/><path d=\"M19 3a2 2 0 0 1 2 2\"/><path d=\"M5 21a2 2 0 0 1-2-2\"/><path d=\"M9 3h1\"/><path d=\"M9 21h2\"/><path d=\"M14 3h1\"/><path d=\"M3 9v1\"/><path d=\"M21 9v2\"/><path d=\"M3 14v1\"/>","inspector element mouse click pointer box browser selector target dom node"],"square-divide":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><line x1=\"8\" x2=\"16\" y1=\"12\" y2=\"12\"/><line x1=\"12\" x2=\"12\" y1=\"16\" y2=\"16\"/><line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"8\"/>","calculate math \u00f7 /"],"square-dot":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/>","git diff modified ."],"square-equal":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M7 10h10\"/><path d=\"M7 14h10\"/>","calculate ="],"square-function":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><path d=\"M9 17c2 0 2.8-1 2.8-2.8V10c0-2 1-3.3 3.2-3\"/><path d=\"M9 11.2h5.7\"/>","programming code automation math"],"square-kanban":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M8 7v7\"/><path d=\"M12 7v4\"/><path d=\"M16 7v9\"/>","projects manage overview board tickets issues roadmap plan intentions productivity work agile code coding toolbar button"],"square-library":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M7 7v10\"/><path d=\"M11 7v10\"/><path d=\"m15 7 2 10\"/>","books reading written authors stories fiction novels information knowledge education high school university college academy learning study research collection vinyl records albums music package"],"square-m":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M8 16V8l4 4 4-4v8\"/>","metro subway underground track line"],"square-menu":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M7 8h10\"/><path d=\"M7 12h10\"/><path d=\"M7 16h10\"/>","bars navigation hamburger options menu bar panel"],"square-minus":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M8 12h8\"/>","subtract remove decrease reduce calculator button keyboard line divider separator horizontal rule hr html markup markdown --- toolbar operator code coding minimum downgrade"],"square-mouse-pointer":["<path d=\"M12.034 12.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.943l-3.444 1.068a1 1 0 0 0-.66.66l-1.067 3.443a.5.5 0 0 1-.943.033z\"/><path d=\"M21 11V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6\"/>","inspector element mouse click pointer box browser selector target dom node"],"square-parking":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 17V7h4a3 3 0 0 1 0 6H9\"/>","parking lot car park"],"square-parking-off":["<path d=\"M3.6 3.6A2 2 0 0 1 5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-.59 1.41\"/><path d=\"M3 8.7V19a2 2 0 0 0 2 2h10.3\"/><path d=\"m2 2 20 20\"/><path d=\"M13 13a3 3 0 1 0 0-6H9v2\"/><path d=\"M9 17v-2.3\"/>","parking lot car park no parking"],"square-pen":["<path d=\"M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7\"/><path d=\"M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z\"/>","pencil change create draw sketch draft writer writing biro ink marker felt tip stationery artist"],"square-percent":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"m15 9-6 6\"/><path d=\"M9 9h.01\"/><path d=\"M15 15h.01\"/>","verified unverified sale discount offer marketing sticker price tag"],"square-pi":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M7 7h10\"/><path d=\"M10 7v10\"/><path d=\"M16 17a2 2 0 0 1-2-2V7\"/>","constant code coding programming symbol trigonometry geometry formula"],"square-pilcrow":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M12 12H9.5a2.5 2.5 0 0 1 0-5H17\"/><path d=\"M12 7v10\"/><path d=\"M16 7v10\"/>","paragraph mark paraph blind typography type text prose symbol"],"square-play":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"m9 8 6 4-6 4Z\"/>","music audio video start run"],"square-plus":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M8 12h8\"/><path d=\"M12 8v8\"/>","add new increase increment positive calculate calculator button keyboard toolbar maximum upgrade extra operator join concatenate code coding +"],"square-power":["<path d=\"M12 7v4\"/><path d=\"M7.998 9.003a5 5 0 1 0 8-.005\"/><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/>","on off device switch toggle binary boolean reboot restart button keyboard troubleshoot"],"square-radical":["<path d=\"M7 12h2l2 5 2-10h4\"/><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/>","calculate formula math operator root square symbol"],"square-scissors":["<rect width=\"20\" height=\"20\" x=\"2\" y=\"2\" rx=\"2\"/><circle cx=\"8\" cy=\"8\" r=\"2\"/><path d=\"M9.414 9.414 12 12\"/><path d=\"M14.8 14.8 18 18\"/><circle cx=\"8\" cy=\"16\" r=\"2\"/><path d=\"m18 6-8.586 8.586\"/>","cut snippet chop stationery crafts toolbar button"],"square-sigma":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M16 8.9V7H8l4 5-4 5h8v-1.9\"/>","sum calculate formula math enumeration enumerate"],"square-slash":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><line x1=\"9\" x2=\"15\" y1=\"15\" y2=\"9\"/>","git diff ignored divide division shortcut or /"],"square-split-horizontal":["<path d=\"M8 19H5c-1 0-2-1-2-2V7c0-1 1-2 2-2h3\"/><path d=\"M16 5h3c1 0 2 1 2 2v10c0 1-1 2-2 2h-3\"/><line x1=\"12\" x2=\"12\" y1=\"4\" y2=\"20\"/>","split divide"],"square-split-vertical":["<path d=\"M5 8V5c0-1 1-2 2-2h10c1 0 2 1 2 2v3\"/><path d=\"M19 16v3c0 1-1 2-2 2H7c-1 0-2-1-2-2v-3\"/><line x1=\"4\" x2=\"20\" y1=\"12\" y2=\"12\"/>","split divide"],"square-square":["<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><rect x=\"8\" y=\"8\" width=\"8\" height=\"8\" rx=\"1\"/>","float center rectangle"],"square-stack":["<path d=\"M4 10c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2\"/><path d=\"M10 16c-1.1 0-2-.9-2-2v-4c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2\"/><rect width=\"8\" height=\"8\" x=\"14\" y=\"14\" rx=\"2\"/>","versions clone copy duplicate multiple revisions version control backup history"],"square-terminal":["<path d=\"m7 11 2-2-2-2\"/><path d=\"M11 13h4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/>","code command line prompt shell"],"square-user":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/><path d=\"M7 21v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2\"/>","person account contact"],"square-user-round":["<path d=\"M18 21a6 6 0 0 0-12 0\"/><circle cx=\"12\" cy=\"11\" r=\"4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/>","person account contact"],"square-x":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><path d=\"m15 9-6 6\"/><path d=\"m9 9 6 6\"/>","cancel close delete remove times clear math multiply multiplication"],"squircle":["<path d=\"M12 3c7.2 0 9 1.8 9 9s-1.8 9-9 9-9-1.8-9-9 1.8-9 9-9\"/>","shape"],"squirrel":["<path d=\"M15.236 22a3 3 0 0 0-2.2-5\"/><path d=\"M16 20a3 3 0 0 1 3-3h1a2 2 0 0 0 2-2v-2a4 4 0 0 0-4-4V4\"/><path d=\"M18 13h.01\"/><path d=\"M18 6a4 4 0 0 0-4 4 7 7 0 0 0-7 7c0-5 4-5 4-10.5a4.5 4.5 0 1 0-9 0 2.5 2.5 0 0 0 5 0C7 10 3 11 3 17c0 2.8 2.2 5 5 5h10\"/>","animal rodent pet pest nuts retrieve updates storage stash"],"stamp":["<path d=\"M5 22h14\"/><path d=\"M19.27 13.73A2.5 2.5 0 0 0 17.5 13h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1.5c0-.66-.26-1.3-.73-1.77Z\"/><path d=\"M14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-3-3c-1.66 0-3 1-3 3s1 2 1 3.5V13\"/>","mark print clone loyalty library"],"star":["<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z\"/>","bookmark favorite like review rating"],"star-half":["<path d=\"M12 18.338a2.1 2.1 0 0 0-.987.244L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16l2.309-4.679A.53.53 0 0 1 12 2\"/>","bookmark favorite like review rating"],"star-off":["<path d=\"M8.34 8.34 2 9.27l5 4.87L5.82 21 12 17.77 18.18 21l-.59-3.43\"/><path d=\"M18.42 12.76 22 9.27l-6.91-1L12 2l-1.44 2.91\"/><line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\"/>","dislike unlike remove unrate"],"step-back":["<line x1=\"18\" x2=\"18\" y1=\"20\" y2=\"4\"/><polygon points=\"14,20 4,12 14,4\"/>","arrow previous music left reverse"],"step-forward":["<line x1=\"6\" x2=\"6\" y1=\"4\" y2=\"20\"/><polygon points=\"10,4 20,12 10,20\"/>","arrow next music right continue"],"stethoscope":["<path d=\"M11 2v2\"/><path d=\"M5 2v2\"/><path d=\"M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1\"/><path d=\"M8 15a6 6 0 0 0 12 0v-3\"/><circle cx=\"20\" cy=\"10\" r=\"2\"/>","phonendoscope medical heart lungs sound"],"sticker":["<path d=\"M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z\"/><path d=\"M14 3v4a2 2 0 0 0 2 2h4\"/><path d=\"M8 13h.01\"/><path d=\"M16 13h.01\"/><path d=\"M10 16s.8 1 2 1c1.3 0 2-1 2-1\"/>","reaction emotion smile happy feedback"],"sticky-note":["<path d=\"M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z\"/><path d=\"M15 3v4a2 2 0 0 0 2 2h4\"/>","post-it comment annotation reaction memo reminder todo task idea brainstorm document page paper sheet stationary office"],"store":["<path d=\"m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7\"/><path d=\"M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8\"/><path d=\"M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4\"/><path d=\"M2 7h20\"/><path d=\"M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7\"/>","shop supermarket stand boutique building"],"stretch-horizontal":["<rect width=\"20\" height=\"6\" x=\"2\" y=\"4\" rx=\"2\"/><rect width=\"20\" height=\"6\" x=\"2\" y=\"14\" rx=\"2\"/>","items flex justify distribute"],"stretch-vertical":["<rect width=\"6\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\"/><rect width=\"6\" height=\"20\" x=\"14\" y=\"2\" rx=\"2\"/>","items flex justify distribute"],"strikethrough":["<path d=\"M16 4H9a3 3 0 0 0-2.83 4\"/><path d=\"M14 12a4 4 0 0 1 0 8H6\"/><line x1=\"4\" x2=\"20\" y1=\"12\" y2=\"12\"/>","cross out delete remove format"],"subscript":["<path d=\"m4 5 8 8\"/><path d=\"m12 5-8 8\"/><path d=\"M20 19h-4c0-1.5.44-2 1.5-2.5S20 15.33 20 14c0-.47-.17-.93-.48-1.29a2.11 2.11 0 0 0-2.62-.44c-.42.24-.74.62-.9 1.07\"/>","text"],"sun":["<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2\"/><path d=\"M12 20v2\"/><path d=\"m4.93 4.93 1.41 1.41\"/><path d=\"m17.66 17.66 1.41 1.41\"/><path d=\"M2 12h2\"/><path d=\"M20 12h2\"/><path d=\"m6.34 17.66-1.41 1.41\"/><path d=\"m19.07 4.93-1.41 1.41\"/>","brightness weather light summer"],"sun-dim":["<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 4h.01\"/><path d=\"M20 12h.01\"/><path d=\"M12 20h.01\"/><path d=\"M4 12h.01\"/><path d=\"M17.657 6.343h.01\"/><path d=\"M17.657 17.657h.01\"/><path d=\"M6.343 17.657h.01\"/><path d=\"M6.343 6.343h.01\"/>","brightness dim low brightness low"],"sun-medium":["<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 3v1\"/><path d=\"M12 20v1\"/><path d=\"M3 12h1\"/><path d=\"M20 12h1\"/><path d=\"m18.364 5.636-.707.707\"/><path d=\"m6.343 17.657-.707.707\"/><path d=\"m5.636 5.636.707.707\"/><path d=\"m17.657 17.657.707.707\"/>","brightness medium"],"sun-moon":["<path d=\"M12 8a2.83 2.83 0 0 0 4 4 4 4 0 1 1-4-4\"/><path d=\"M12 2v2\"/><path d=\"M12 20v2\"/><path d=\"m4.9 4.9 1.4 1.4\"/><path d=\"m17.7 17.7 1.4 1.4\"/><path d=\"M2 12h2\"/><path d=\"M20 12h2\"/><path d=\"m6.3 17.7-1.4 1.4\"/><path d=\"m19.1 4.9-1.4 1.4\"/>","night dark light moon sun brightness theme auto theme system theme appearance"],"sun-snow":["<path d=\"M10 9a3 3 0 1 0 0 6\"/><path d=\"M2 12h1\"/><path d=\"M14 21V3\"/><path d=\"M10 4V3\"/><path d=\"M10 21v-1\"/><path d=\"m3.64 18.36.7-.7\"/><path d=\"m4.34 6.34-.7-.7\"/><path d=\"M14 12h8\"/><path d=\"m17 4-3 3\"/><path d=\"m14 17 3 3\"/><path d=\"m21 15-3-3 3-3\"/>","weather air conditioning temperature hot cold seasons"],"sunrise":["<path d=\"M12 2v8\"/><path d=\"m4.93 10.93 1.41 1.41\"/><path d=\"M2 18h2\"/><path d=\"M20 18h2\"/><path d=\"m19.07 10.93-1.41 1.41\"/><path d=\"M22 22H2\"/><path d=\"m8 6 4-4 4 4\"/><path d=\"M16 18a4 4 0 0 0-8 0\"/>","weather time morning day"],"sunset":["<path d=\"M12 10V2\"/><path d=\"m4.93 10.93 1.41 1.41\"/><path d=\"M2 18h2\"/><path d=\"M20 18h2\"/><path d=\"m19.07 10.93-1.41 1.41\"/><path d=\"M22 22H2\"/><path d=\"m16 6-4 4-4-4\"/><path d=\"M16 18a4 4 0 0 0-8 0\"/>","weather time evening night"],"superscript":["<path d=\"m4 19 8-8\"/><path d=\"m12 19-8-8\"/><path d=\"M20 12h-4c0-1.5.442-2 1.5-2.5S20 8.334 20 7.002c0-.472-.17-.93-.484-1.29a2.105 2.105 0 0 0-2.617-.436c-.42.239-.738.614-.899 1.06\"/>","text exponent"],"swatch-book":["<path d=\"M11 17a4 4 0 0 1-8 0V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2Z\"/><path d=\"M16.7 13H19a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H7\"/><path d=\"M 7 17h.01\"/><path d=\"m11 8 2.3-2.3a2.4 2.4 0 0 1 3.404.004L18.6 7.6a2.4 2.4 0 0 1 .026 3.434L9.9 19.8\"/>","colors colours swatches pantone shades tint hue saturation brightness theme scheme palette samples textile carpet"],"swiss-franc":["<path d=\"M10 21V3h8\"/><path d=\"M6 16h9\"/><path d=\"M10 9.5h7\"/>","currency money payment"],"switch-camera":["<path d=\"M11 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5\"/><path d=\"M13 5h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"m18 22-3-3 3-3\"/><path d=\"m6 2 3 3-3 3\"/>","photo selfie front back"],"sword":["<polyline points=\"14.5 17.5 3 6 3 3 6 3 17.5 14.5\"/><line x1=\"13\" x2=\"19\" y1=\"19\" y2=\"13\"/><line x1=\"16\" x2=\"20\" y1=\"16\" y2=\"20\"/><line x1=\"19\" x2=\"21\" y1=\"21\" y2=\"19\"/>","battle challenge game war weapon"],"swords":["<polyline points=\"14.5 17.5 3 6 3 3 6 3 17.5 14.5\"/><line x1=\"13\" x2=\"19\" y1=\"19\" y2=\"13\"/><line x1=\"16\" x2=\"20\" y1=\"16\" y2=\"20\"/><line x1=\"19\" x2=\"21\" y1=\"21\" y2=\"19\"/><polyline points=\"14.5 6.5 18 3 21 3 21 6 17.5 9.5\"/><line x1=\"5\" x2=\"9\" y1=\"14\" y2=\"18\"/><line x1=\"7\" x2=\"4\" y1=\"17\" y2=\"20\"/><line x1=\"3\" x2=\"5\" y1=\"19\" y2=\"21\"/>","battle challenge game war weapon"],"syringe":["<path d=\"m18 2 4 4\"/><path d=\"m17 7 3-3\"/><path d=\"M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5\"/><path d=\"m9 11 4 4\"/><path d=\"m5 19-3 3\"/><path d=\"m14 4 6 6\"/>","medicine medical needle pump plunger nozzle blood"],"table":["<path d=\"M12 3v18\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 9h18\"/><path d=\"M3 15h18\"/>","spreadsheet grid"],"table-2":["<path d=\"M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18\"/>","spreadsheet grid"],"table-cells-merge":["<path d=\"M12 21v-6\"/><path d=\"M12 9V3\"/><path d=\"M3 15h18\"/><path d=\"M3 9h18\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/>","spreadsheet grid row"],"table-cells-split":["<path d=\"M12 15V9\"/><path d=\"M3 15h18\"/><path d=\"M3 9h18\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/>","spreadsheet grid row"],"table-columns-split":["<path d=\"M14 14v2\"/><path d=\"M14 20v2\"/><path d=\"M14 2v2\"/><path d=\"M14 8v2\"/><path d=\"M2 15h8\"/><path d=\"M2 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H2\"/><path d=\"M2 9h8\"/><path d=\"M22 15h-4\"/><path d=\"M22 3h-2a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h2\"/><path d=\"M22 9h-4\"/><path d=\"M5 3v18\"/>","spreadsheet grid cut break divide separate segment"],"table-of-contents":["<path d=\"M16 12H3\"/><path d=\"M16 18H3\"/><path d=\"M16 6H3\"/><path d=\"M21 12h.01\"/><path d=\"M21 18h.01\"/><path d=\"M21 6h.01\"/>","toc outline navigation document structure index overview sections chapters content documentation manual knowledge base faq"],"table-properties":["<path d=\"M15 3v18\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M21 9H3\"/><path d=\"M21 15H3\"/>","property list plist spreadsheet grid dictionary object hash"],"table-rows-split":["<path d=\"M14 10h2\"/><path d=\"M15 22v-8\"/><path d=\"M15 2v4\"/><path d=\"M2 10h2\"/><path d=\"M20 10h2\"/><path d=\"M3 19h18\"/><path d=\"M3 22v-6a2 2 135 0 1 2-2h14a2 2 45 0 1 2 2v6\"/><path d=\"M3 2v2a2 2 45 0 0 2 2h14a2 2 135 0 0 2-2V2\"/><path d=\"M8 10h2\"/><path d=\"M9 22v-8\"/><path d=\"M9 2v4\"/>","spreadsheet grid cut break divide separate segment"],"tablet":["<rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\" ry=\"2\"/><line x1=\"12\" x2=\"12.01\" y1=\"18\" y2=\"18\"/>","device"],"tablet-smartphone":["<rect width=\"10\" height=\"14\" x=\"3\" y=\"8\" rx=\"2\"/><path d=\"M5 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2h-2.4\"/><path d=\"M8 18h.01\"/>","responsive screens browser testing mobile"],"tablets":["<circle cx=\"7\" cy=\"7\" r=\"5\"/><circle cx=\"17\" cy=\"17\" r=\"5\"/><path d=\"M12 17h10\"/><path d=\"m3.46 10.54 7.08-7.08\"/>","medicine medication drug prescription pills pharmacy"],"tally-1":["<path d=\"M4 4v16\"/>","count score enumerate days one 1 first bar prison cell sentence"],"tally-2":["<path d=\"M4 4v16\"/><path d=\"M9 4v16\"/>","count score enumerate days two 2 second double bars prison cell sentence"],"tally-3":["<path d=\"M4 4v16\"/><path d=\"M9 4v16\"/><path d=\"M14 4v16\"/>","count score enumerate days three 3 third triple bars prison cell sentence"],"tally-4":["<path d=\"M4 4v16\"/><path d=\"M9 4v16\"/><path d=\"M14 4v16\"/><path d=\"M19 4v16\"/>","count score enumerate days 4 fourth quadruple bars prison cell sentence"],"tally-5":["<path d=\"M4 4v16\"/><path d=\"M9 4v16\"/><path d=\"M14 4v16\"/><path d=\"M19 4v16\"/><path d=\"M22 6 2 18\"/>","count score enumerate days five 5 fifth bars prison cell sentence slash /"],"tangent":["<circle cx=\"17\" cy=\"4\" r=\"2\"/><path d=\"M15.59 5.41 5.41 15.59\"/><circle cx=\"4\" cy=\"17\" r=\"2\"/><path d=\"M12 22s-4-9-1.5-11.5S22 12 22 12\"/>","tangential shape circle geometry trigonometry bezier curve"],"target":["<circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"6\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>","logo bullseye deadline projects overview work productivity"],"telescope":["<path d=\"m10.065 12.493-6.18 1.318a.934.934 0 0 1-1.108-.702l-.537-2.15a1.07 1.07 0 0 1 .691-1.265l13.504-4.44\"/><path d=\"m13.56 11.747 4.332-.924\"/><path d=\"m16 21-3.105-6.21\"/><path d=\"M16.485 5.94a2 2 0 0 1 1.455-2.425l1.09-.272a1 1 0 0 1 1.212.727l1.515 6.06a1 1 0 0 1-.727 1.213l-1.09.272a2 2 0 0 1-2.425-1.455z\"/><path d=\"m6.158 8.633 1.114 4.456\"/><path d=\"m8 21 3.105-6.21\"/><circle cx=\"12\" cy=\"13\" r=\"2\"/>","astronomy space discovery exploration explore vision perspective focus stargazing observe view"],"tent":["<path d=\"M3.5 21 14 3\"/><path d=\"M20.5 21 10 3\"/><path d=\"M15.5 21 12 15l-3.5 6\"/><path d=\"M2 21h20\"/>","tipi teepee wigwam lodge camping campsite holiday retreat nomadic native american indian wilderness outdoors"],"tent-tree":["<circle cx=\"4\" cy=\"4\" r=\"2\"/><path d=\"m14 5 3-3 3 3\"/><path d=\"m14 10 3-3 3 3\"/><path d=\"M17 14V2\"/><path d=\"M17 14H7l-5 8h20Z\"/><path d=\"M8 14v8\"/><path d=\"m9 14 5 8\"/>","camping campsite holiday retreat nomadic wilderness outdoors"],"terminal":["<polyline points=\"4 17 10 11 4 5\"/><line x1=\"12\" x2=\"20\" y1=\"19\" y2=\"19\"/>","code command line prompt shell"],"test-tube":["<path d=\"M14.5 2v17.5c0 1.4-1.1 2.5-2.5 2.5c-1.4 0-2.5-1.1-2.5-2.5V2\"/><path d=\"M8.5 2h7\"/><path d=\"M14.5 16h-5\"/>","tube vial phial flask ampoule ampule lab chemistry experiment test"],"test-tube-diagonal":["<path d=\"M21 7 6.82 21.18a2.83 2.83 0 0 1-3.99-.01a2.83 2.83 0 0 1 0-4L17 3\"/><path d=\"m16 2 6 6\"/><path d=\"M12 16H4\"/>","tube vial phial flask ampoule ampule lab chemistry experiment test"],"test-tubes":["<path d=\"M9 2v17.5A2.5 2.5 0 0 1 6.5 22A2.5 2.5 0 0 1 4 19.5V2\"/><path d=\"M20 2v17.5a2.5 2.5 0 0 1-2.5 2.5a2.5 2.5 0 0 1-2.5-2.5V2\"/><path d=\"M3 2h7\"/><path d=\"M14 2h7\"/><path d=\"M9 16H4\"/><path d=\"M20 16h-5\"/>","tubes vials phials flasks ampoules ampules lab chemistry experiment test"],"text":["<path d=\"M17 6.1H3\"/><path d=\"M21 12.1H3\"/><path d=\"M15.1 18H3\"/>","find search data txt pdf document"],"text-cursor":["<path d=\"M17 22h-1a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4h1\"/><path d=\"M7 22h1a4 4 0 0 0 4-4v-1\"/><path d=\"M7 2h1a4 4 0 0 1 4 4v1\"/>","select"],"text-cursor-input":["<path d=\"M5 4h1a3 3 0 0 1 3 3 3 3 0 0 1 3-3h1\"/><path d=\"M13 20h-1a3 3 0 0 1-3-3 3 3 0 0 1-3 3H5\"/><path d=\"M5 16H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h1\"/><path d=\"M13 8h7a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-7\"/><path d=\"M9 7v10\"/>","select"],"text-quote":["<path d=\"M17 6H3\"/><path d=\"M21 12H8\"/><path d=\"M21 18H8\"/><path d=\"M3 12v6\"/>","blockquote quotation indent reply response"],"text-search":["<path d=\"M21 6H3\"/><path d=\"M10 12H3\"/><path d=\"M10 18H3\"/><circle cx=\"17\" cy=\"15\" r=\"3\"/><path d=\"m21 19-1.9-1.9\"/>","find data copy txt pdf document scan magnifier magnifying glass"],"text-select":["<path d=\"M5 3a2 2 0 0 0-2 2\"/><path d=\"M19 3a2 2 0 0 1 2 2\"/><path d=\"M21 19a2 2 0 0 1-2 2\"/><path d=\"M5 21a2 2 0 0 1-2-2\"/><path d=\"M9 3h1\"/><path d=\"M9 21h1\"/><path d=\"M14 3h1\"/><path d=\"M14 21h1\"/><path d=\"M3 9v1\"/><path d=\"M21 9v1\"/><path d=\"M3 14v1\"/><path d=\"M21 14v1\"/><line x1=\"7\" x2=\"15\" y1=\"8\" y2=\"8\"/><line x1=\"7\" x2=\"17\" y1=\"12\" y2=\"12\"/><line x1=\"7\" x2=\"13\" y1=\"16\" y2=\"16\"/>","find search selection dashed"],"theater":["<path d=\"M2 10s3-3 3-8\"/><path d=\"M22 10s-3-3-3-8\"/><path d=\"M10 2c0 4.4-3.6 8-8 8\"/><path d=\"M14 2c0 4.4 3.6 8 8 8\"/><path d=\"M2 10s2 2 2 5\"/><path d=\"M22 10s-2 2-2 5\"/><path d=\"M8 15h8\"/><path d=\"M2 22v-1a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1\"/><path d=\"M14 22v-1a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1\"/>","theater theatre entertainment podium stage musical"],"thermometer":["<path d=\"M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z\"/>","temperature celsius fahrenheit weather"],"thermometer-snowflake":["<path d=\"M2 12h10\"/><path d=\"M9 4v16\"/><path d=\"m3 9 3 3-3 3\"/><path d=\"M12 6 9 9 6 6\"/><path d=\"m6 18 3-3 1.5 1.5\"/><path d=\"M20 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z\"/>","temperature celsius fahrenheit weather cold freeze freezing"],"thermometer-sun":["<path d=\"M12 9a4 4 0 0 0-2 7.5\"/><path d=\"M12 3v2\"/><path d=\"m6.6 18.4-1.4 1.4\"/><path d=\"M20 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z\"/><path d=\"M4 13H2\"/><path d=\"M6.34 7.34 4.93 5.93\"/>","temperature celsius fahrenheit weather warm hot"],"thumbs-down":["<path d=\"M17 14V2\"/><path d=\"M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z\"/>","dislike bad emotion"],"thumbs-up":["<path d=\"M7 10v12\"/><path d=\"M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z\"/>","like good emotion"],"ticket":["<path d=\"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z\"/><path d=\"M13 5v2\"/><path d=\"M13 17v2\"/><path d=\"M13 11v2\"/>","entry pass voucher event concert show perforated dashed"],"ticket-check":["<path d=\"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z\"/><path d=\"m9 12 2 2 4-4\"/>","entry pass voucher event concert show booked purchased receipt redeemed validated verified certified checked used"],"ticket-minus":["<path d=\"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z\"/><path d=\"M9 12h6\"/>","entry pass voucher event concert show remove cancel unbook subtract decrease -"],"ticket-percent":["<path d=\"M2 9a3 3 0 1 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 1 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z\"/><path d=\"M9 9h.01\"/><path d=\"m15 9-6 6\"/><path d=\"M15 15h.01\"/>","discount reduced offer voucher entry pass event concert show book purchase %"],"ticket-plus":["<path d=\"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z\"/><path d=\"M9 12h6\"/><path d=\"M12 9v6\"/>","entry pass voucher event concert show book purchase add +"],"ticket-slash":["<path d=\"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z\"/><path d=\"m9.5 14.5 5-5\"/>","entry pass voucher event concert show redeemed used marked checked verified spoiled invalidated void denied refused banned barred forbidden prohibited cancelled cancellation refunded delete"],"ticket-x":["<path d=\"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z\"/><path d=\"m9.5 14.5 5-5\"/><path d=\"m9.5 9.5 5 5\"/>","entry pass voucher event concert show cancelled cancellation refunded used void invalidated spoiled denied refused banned barred forbidden prohibited delete remove clear error x"],"tickets":["<path d=\"m4.5 8 10.58-5.06a1 1 0 0 1 1.342.488L18.5 8\"/><path d=\"M6 10V8\"/><path d=\"M6 14v1\"/><path d=\"M6 19v2\"/><rect x=\"2\" y=\"8\" width=\"20\" height=\"13\" rx=\"2\"/>","trip travel pass entry voucher event concert show perforated dashed"],"tickets-plane":["<path d=\"M10.5 17h1.227a2 2 0 0 0 1.345-.52L18 12\"/><path d=\"m12 13.5 3.75.5\"/><path d=\"m4.5 8 10.58-5.06a1 1 0 0 1 1.342.488L18.5 8\"/><path d=\"M6 10V8\"/><path d=\"M6 14v1\"/><path d=\"M6 19v2\"/><rect x=\"2\" y=\"8\" width=\"20\" height=\"13\" rx=\"2\"/>","plane trip airplane flight travel fly takeoff vacation passenger pass check-in airport"],"timer":["<line x1=\"10\" x2=\"14\" y1=\"2\" y2=\"2\"/><line x1=\"12\" x2=\"15\" y1=\"14\" y2=\"11\"/><circle cx=\"12\" cy=\"14\" r=\"8\"/>","time timer stopwatch"],"timer-off":["<path d=\"M10 2h4\"/><path d=\"M4.6 11a8 8 0 0 0 1.7 8.7 8 8 0 0 0 8.7 1.7\"/><path d=\"M7.4 7.4a8 8 0 0 1 10.3 1 8 8 0 0 1 .9 10.2\"/><path d=\"m2 2 20 20\"/><path d=\"M12 12v-2\"/>","time timer stopwatch"],"timer-reset":["<path d=\"M10 2h4\"/><path d=\"M12 14v-4\"/><path d=\"M4 13a8 8 0 0 1 8-7 8 8 0 1 1-5.3 14L4 17.6\"/><path d=\"M9 17H4v5\"/>","time timer stopwatch"],"toggle-left":["<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"6\" ry=\"6\"/><circle cx=\"8\" cy=\"12\" r=\"2\"/>","on off switch boolean"],"toggle-right":["<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"6\" ry=\"6\"/><circle cx=\"16\" cy=\"12\" r=\"2\"/>","on off switch boolean"],"toilet":["<path d=\"M7 12h13a1 1 0 0 1 1 1 5 5 0 0 1-5 5h-.598a.5.5 0 0 0-.424.765l1.544 2.47a.5.5 0 0 1-.424.765H5.402a.5.5 0 0 1-.424-.765L7 18\"/><path d=\"M8 18a5 5 0 0 1-5-5V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8\"/>","toilet potty bathroom washroom"],"tornado":["<path d=\"M21 4H3\"/><path d=\"M18 8H6\"/><path d=\"M19 12H9\"/><path d=\"M16 16h-6\"/><path d=\"M11 20H9\"/>","weather wind storm hurricane"],"torus":["<ellipse cx=\"12\" cy=\"11\" rx=\"3\" ry=\"2\"/><ellipse cx=\"12\" cy=\"12.5\" rx=\"10\" ry=\"8.5\"/>","donut doughnut ring hollow 3d fast food junk food snack treat sweet sugar dessert"],"touchpad":["<rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"/><path d=\"M2 14h20\"/><path d=\"M12 20v-6\"/>","trackpad cursor"],"touchpad-off":["<path d=\"M4 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16\"/><path d=\"M2 14h12\"/><path d=\"M22 14h-2\"/><path d=\"M12 20v-6\"/><path d=\"m2 2 20 20\"/><path d=\"M22 16V6a2 2 0 0 0-2-2H10\"/>","trackpad cursor"],"tower-control":["<path d=\"M18.2 12.27 20 6H4l1.8 6.27a1 1 0 0 0 .95.73h10.5a1 1 0 0 0 .96-.73Z\"/><path d=\"M8 13v9\"/><path d=\"M16 22v-9\"/><path d=\"m9 6 1 7\"/><path d=\"m15 6-1 7\"/><path d=\"M12 6V2\"/><path d=\"M13 2h-2\"/>","airport travel tower transportation lighthouse"],"toy-brick":["<rect width=\"18\" height=\"12\" x=\"3\" y=\"8\" rx=\"1\"/><path d=\"M10 8V5c0-.6-.4-1-1-1H6a1 1 0 0 0-1 1v3\"/><path d=\"M19 8V5c0-.6-.4-1-1-1h-3a1 1 0 0 0-1 1v3\"/>","lego block addon plugin integration"],"tractor":["<path d=\"m10 11 11 .9a1 1 0 0 1 .8 1.1l-.665 4.158a1 1 0 0 1-.988.842H20\"/><path d=\"M16 18h-5\"/><path d=\"M18 5a1 1 0 0 0-1 1v5.573\"/><path d=\"M3 4h8.129a1 1 0 0 1 .99.863L13 11.246\"/><path d=\"M4 11V4\"/><path d=\"M7 15h.01\"/><path d=\"M8 10.1V4\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/><circle cx=\"7\" cy=\"15\" r=\"5\"/>","farming farmer ranch harvest equipment vehicle"],"traffic-cone":["<path d=\"M9.3 6.2a4.55 4.55 0 0 0 5.4 0\"/><path d=\"M7.9 10.7c.9.8 2.4 1.3 4.1 1.3s3.2-.5 4.1-1.3\"/><path d=\"M13.9 3.5a1.93 1.93 0 0 0-3.8-.1l-3 10c-.1.2-.1.4-.1.6 0 1.7 2.2 3 5 3s5-1.3 5-3c0-.2 0-.4-.1-.5Z\"/><path d=\"m7.5 12.2-4.7 2.7c-.5.3-.8.7-.8 1.1s.3.8.8 1.1l7.6 4.5c.9.5 2.1.5 3 0l7.6-4.5c.7-.3 1-.7 1-1.1s-.3-.8-.8-1.1l-4.7-2.8\"/>","roadworks tarmac safety block"],"train-front":["<path d=\"M8 3.1V7a4 4 0 0 0 8 0V3.1\"/><path d=\"m9 15-1-1\"/><path d=\"m15 15 1-1\"/><path d=\"M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z\"/><path d=\"m8 19-2 3\"/><path d=\"m16 19 2 3\"/>","railway metro subway underground high-speed bullet fast track line"],"train-front-tunnel":["<path d=\"M2 22V12a10 10 0 1 1 20 0v10\"/><path d=\"M15 6.8v1.4a3 2.8 0 1 1-6 0V6.8\"/><path d=\"M10 15h.01\"/><path d=\"M14 15h.01\"/><path d=\"M10 19a4 4 0 0 1-4-4v-3a6 6 0 1 1 12 0v3a4 4 0 0 1-4 4Z\"/><path d=\"m9 19-2 3\"/><path d=\"m15 19 2 3\"/>","railway metro subway underground speed bullet fast track line"],"train-track":["<path d=\"M2 17 17 2\"/><path d=\"m2 14 8 8\"/><path d=\"m5 11 8 8\"/><path d=\"m8 8 8 8\"/><path d=\"m11 5 8 8\"/><path d=\"m14 2 8 8\"/><path d=\"M7 22 22 7\"/>","railway line"],"tram-front":["<rect width=\"16\" height=\"16\" x=\"4\" y=\"3\" rx=\"2\"/><path d=\"M4 11h16\"/><path d=\"M12 3v8\"/><path d=\"m8 19-2 3\"/><path d=\"m18 22-2-3\"/><path d=\"M8 15h.01\"/><path d=\"M16 15h.01\"/>","railway metro subway underground track line tourism"],"trash":["<path d=\"M3 6h18\"/><path d=\"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6\"/><path d=\"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2\"/>","garbage delete remove bin"],"trash-2":["<path d=\"M3 6h18\"/><path d=\"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6\"/><path d=\"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2\"/><line x1=\"10\" x2=\"10\" y1=\"11\" y2=\"17\"/><line x1=\"14\" x2=\"14\" y1=\"11\" y2=\"17\"/>","garbage delete remove bin"],"tree-deciduous":["<path d=\"M8 19a4 4 0 0 1-2.24-7.32A3.5 3.5 0 0 1 9 6.03V6a3 3 0 1 1 6 0v.04a3.5 3.5 0 0 1 3.24 5.65A4 4 0 0 1 16 19Z\"/><path d=\"M12 19v3\"/>","tree forest park nature"],"tree-palm":["<path d=\"M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4\"/><path d=\"M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3\"/><path d=\"M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35\"/><path d=\"M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14\"/>","vacation leisure island"],"tree-pine":["<path d=\"m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7H17Z\"/><path d=\"M12 22v-3\"/>","tree pine forest park nature"],"trees":["<path d=\"M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z\"/><path d=\"M7 16v6\"/><path d=\"M13 19v3\"/><path d=\"M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5\"/>","tree forest park nature"],"trello":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><rect width=\"3\" height=\"9\" x=\"7\" y=\"7\"/><rect width=\"3\" height=\"5\" x=\"14\" y=\"7\"/>","logo brand"],"trending-down":["<polyline points=\"22 17 13.5 8.5 8.5 13.5 2 7\"/><polyline points=\"16 17 22 17 22 11\"/>","statistics"],"trending-up":["<polyline points=\"22 7 13.5 15.5 8.5 10.5 2 17\"/><polyline points=\"16 7 22 7 22 13\"/>","statistics"],"trending-up-down":["<path d=\"M14.828 14.828 21 21\"/><path d=\"M21 16v5h-5\"/><path d=\"m21 3-9 9-4-4-6 6\"/><path d=\"M21 8V3h-5\"/>","arrows estimated indeterminate data fluctuation uncertain forecast variable prediction dynamic volatile"],"triangle":["<path d=\"M13.73 4a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z\"/>","equilateral delta shape pyramid hierarchy"],"triangle-alert":["<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/>","warning alert danger exclamation mark linter"],"triangle-right":["<path d=\"M22 18a2 2 0 0 1-2 2H3c-1.1 0-1.3-.6-.4-1.3L20.4 4.3c.9-.7 1.6-.4 1.6.7Z\"/>","volume controls controller tv remote geometry delta ramp slope incline increase"],"trophy":["<path d=\"M6 9H4.5a2.5 2.5 0 0 1 0-5H6\"/><path d=\"M18 9h1.5a2.5 2.5 0 0 0 0-5H18\"/><path d=\"M4 22h16\"/><path d=\"M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22\"/><path d=\"M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22\"/><path d=\"M18 2H6v7a6 6 0 0 0 12 0V2Z\"/>","prize sports winner achievement award"],"truck":["<path d=\"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2\"/><path d=\"M15 18H9\"/><path d=\"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14\"/><circle cx=\"17\" cy=\"18\" r=\"2\"/><circle cx=\"7\" cy=\"18\" r=\"2\"/>","delivery van shipping haulage lorry"],"turtle":["<path d=\"m12 10 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a8 8 0 1 0-16 0v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3l2-4h4Z\"/><path d=\"M4.82 7.9 8 10\"/><path d=\"M15.18 7.9 12 10\"/><path d=\"M16.93 10H20a2 2 0 0 1 0 4H2\"/>","animal pet tortoise slow speed"],"tv":["<rect width=\"20\" height=\"15\" x=\"2\" y=\"7\" rx=\"2\" ry=\"2\"/><polyline points=\"17 2 12 7 7 2\"/>","television stream display widescreen high-definition hd 1080p 4k 8k smart digital video entertainment showtime channels terrestrial satellite cable broadcast live frequency tune scan aerial"],"tv-minimal":["<path d=\"M7 21h10\"/><rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"/>","flatscreen television stream display widescreen high-definition hd 1080p 4k 8k smart digital video home cinema entertainment showtime channels catchup"],"tv-minimal-play":["<path d=\"M10 7.75a.75.75 0 0 1 1.142-.638l3.664 2.249a.75.75 0 0 1 0 1.278l-3.664 2.25a.75.75 0 0 1-1.142-.64z\"/><path d=\"M7 21h10\"/><rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"/>","flatscreen television stream display widescreen high-definition hd 1080p 4k 8k smart digital video movie live ott running start film home cinema entertainment showtime channels catchup"],"twitch":["<path d=\"M21 2H3v16h5v4l4-4h5l4-4V2zm-10 9V7m5 4V7\"/>","logo social"],"twitter":["<path d=\"M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z\"/>","logo social"],"type":["<polyline points=\"4 7 4 4 20 4 20 7\"/><line x1=\"9\" x2=\"15\" y1=\"20\" y2=\"20\"/><line x1=\"12\" x2=\"12\" y1=\"4\" y2=\"20\"/>","text font typography"],"type-outline":["<path d=\"M14 16.5a.5.5 0 0 0 .5.5h.5a2 2 0 0 1 0 4H9a2 2 0 0 1 0-4h.5a.5.5 0 0 0 .5-.5v-9a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5V8a2 2 0 0 1-4 0V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v3a2 2 0 0 1-4 0v-.5a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5Z\"/>","text font typography silhouette profile contour stroke line"],"umbrella":["<path d=\"M22 12a10.06 10.06 1 0 0-20 0Z\"/><path d=\"M12 12v8a2 2 0 0 0 4 0\"/><path d=\"M12 2v1\"/>","rain weather"],"umbrella-off":["<path d=\"M12 2v1\"/><path d=\"M15.5 21a1.85 1.85 0 0 1-3.5-1v-8H2a10 10 0 0 1 3.428-6.575\"/><path d=\"M17.5 12H22A10 10 0 0 0 9.004 3.455\"/><path d=\"m2 2 20 20\"/>","rain weather uncovered uninsured antivirus unprotected risky"],"underline":["<path d=\"M6 4v6a6 6 0 0 0 12 0V4\"/><line x1=\"4\" x2=\"20\" y1=\"20\" y2=\"20\"/>","text format"],"undo":["<path d=\"M3 7v6h6\"/><path d=\"M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13\"/>","redo rerun history"],"undo-2":["<path d=\"M9 14 4 9l5-5\"/><path d=\"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11\"/>","redo rerun history back return reverse revert direction u-turn"],"undo-dot":["<path d=\"M21 17a9 9 0 0 0-15-6.7L3 13\"/><path d=\"M3 7v6h6\"/><circle cx=\"12\" cy=\"17\" r=\"1\"/>","redo history step back"],"unfold-horizontal":["<path d=\"M16 12h6\"/><path d=\"M8 12H2\"/><path d=\"M12 2v2\"/><path d=\"M12 8v2\"/><path d=\"M12 14v2\"/><path d=\"M12 20v2\"/><path d=\"m19 15 3-3-3-3\"/><path d=\"m5 9-3 3 3 3\"/>","arrow collapse fold vertical dashed"],"unfold-vertical":["<path d=\"M12 22v-6\"/><path d=\"M12 8V2\"/><path d=\"M4 12H2\"/><path d=\"M10 12H8\"/><path d=\"M16 12h-2\"/><path d=\"M22 12h-2\"/><path d=\"m15 19-3 3-3-3\"/><path d=\"m15 5-3-3-3 3\"/>","arrow expand vertical dashed"],"ungroup":["<rect width=\"8\" height=\"6\" x=\"5\" y=\"4\" rx=\"1\"/><rect width=\"8\" height=\"6\" x=\"11\" y=\"14\" rx=\"1\"/>","cubes packages parts units collection cluster separate"],"university":["<circle cx=\"12\" cy=\"10\" r=\"1\"/><path d=\"M22 20V8h-4l-6-4-6 4H2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2\"/><path d=\"M6 17v.01\"/><path d=\"M6 13v.01\"/><path d=\"M18 17v.01\"/><path d=\"M18 13v.01\"/><path d=\"M14 22v-5a2 2 0 0 0-2-2a2 2 0 0 0-2 2v5\"/>","building education childhood school"],"unlink":["<path d=\"m18.84 12.25 1.72-1.71h-.02a5.004 5.004 0 0 0-.12-7.07 5.006 5.006 0 0 0-6.95 0l-1.72 1.71\"/><path d=\"m5.17 11.75-1.71 1.71a5.004 5.004 0 0 0 .12 7.07 5.006 5.006 0 0 0 6.95 0l1.71-1.71\"/><line x1=\"8\" x2=\"8\" y1=\"2\" y2=\"5\"/><line x1=\"2\" x2=\"5\" y1=\"8\" y2=\"8\"/><line x1=\"16\" x2=\"16\" y1=\"19\" y2=\"22\"/><line x1=\"19\" x2=\"22\" y1=\"16\" y2=\"16\"/>","url unchain"],"unlink-2":["<path d=\"M15 7h2a5 5 0 0 1 0 10h-2m-6 0H7A5 5 0 0 1 7 7h2\"/>","url unchain"],"unplug":["<path d=\"m19 5 3-3\"/><path d=\"m2 22 3-3\"/><path d=\"M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z\"/><path d=\"M7.5 13.5 10 11\"/><path d=\"M10.5 16.5 13 14\"/><path d=\"m12 6 6 6 2.3-2.3a2.4 2.4 0 0 0 0-3.4l-2.6-2.6a2.4 2.4 0 0 0-3.4 0Z\"/>","electricity energy electronics socket outlet disconnect"],"upload":["<path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><polyline points=\"17 8 12 3 7 8\"/><line x1=\"12\" x2=\"12\" y1=\"3\" y2=\"15\"/>","file"],"usb":["<circle cx=\"10\" cy=\"7\" r=\"1\"/><circle cx=\"4\" cy=\"20\" r=\"1\"/><path d=\"M4.7 19.3 19 5\"/><path d=\"m21 3-3 1 2 2Z\"/><path d=\"M9.26 7.68 5 12l2 5\"/><path d=\"m10 14 5 2 3.5-3.5\"/><path d=\"m18 12 1-1 1 1-1 1Z\"/>","universal serial bus controller connector interface"],"user":["<path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\"/><circle cx=\"12\" cy=\"7\" r=\"4\"/>","person account contact"],"user-check":["<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><polyline points=\"16 11 18 13 22 9\"/>","followed subscribed done todo tick complete task"],"user-cog":["<circle cx=\"18\" cy=\"15\" r=\"3\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M10 15H6a4 4 0 0 0-4 4v2\"/><path d=\"m21.7 16.4-.9-.3\"/><path d=\"m15.2 13.9-.9-.3\"/><path d=\"m16.6 18.7.3-.9\"/><path d=\"m19.1 12.2.3-.9\"/><path d=\"m19.6 18.7-.4-1\"/><path d=\"m16.8 12.3-.4-1\"/><path d=\"m14.3 16.6 1-.4\"/><path d=\"m20.7 13.8 1-.4\"/>","settings edit cog gear"],"user-minus":["<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><line x1=\"22\" x2=\"16\" y1=\"11\" y2=\"11\"/>","delete remove unfollow unsubscribe"],"user-pen":["<path d=\"M11.5 15H7a4 4 0 0 0-4 4v2\"/><path d=\"M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/><circle cx=\"10\" cy=\"7\" r=\"4\"/>","person account contact profile edit change"],"user-plus":["<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><line x1=\"19\" x2=\"19\" y1=\"8\" y2=\"14\"/><line x1=\"22\" x2=\"16\" y1=\"11\" y2=\"11\"/>","new add create follow subscribe"],"user-round":["<circle cx=\"12\" cy=\"8\" r=\"5\"/><path d=\"M20 21a8 8 0 0 0-16 0\"/>","person account contact"],"user-round-check":["<path d=\"M2 21a8 8 0 0 1 13.292-6\"/><circle cx=\"10\" cy=\"8\" r=\"5\"/><path d=\"m16 19 2 2 4-4\"/>","followed subscribed done todo tick complete task"],"user-round-cog":["<path d=\"M2 21a8 8 0 0 1 10.434-7.62\"/><circle cx=\"10\" cy=\"8\" r=\"5\"/><circle cx=\"18\" cy=\"18\" r=\"3\"/><path d=\"m19.5 14.3-.4.9\"/><path d=\"m16.9 20.8-.4.9\"/><path d=\"m21.7 19.5-.9-.4\"/><path d=\"m15.2 16.9-.9-.4\"/><path d=\"m21.7 16.5-.9.4\"/><path d=\"m15.2 19.1-.9.4\"/><path d=\"m19.5 21.7-.4-.9\"/><path d=\"m16.9 15.2-.4-.9\"/>","settings edit cog gear"],"user-round-minus":["<path d=\"M2 21a8 8 0 0 1 13.292-6\"/><circle cx=\"10\" cy=\"8\" r=\"5\"/><path d=\"M22 19h-6\"/>","delete remove unfollow unsubscribe"],"user-round-pen":["<path d=\"M2 21a8 8 0 0 1 10.821-7.487\"/><path d=\"M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/><circle cx=\"10\" cy=\"8\" r=\"5\"/>","person account contact profile edit change"],"user-round-plus":["<path d=\"M2 21a8 8 0 0 1 13.292-6\"/><circle cx=\"10\" cy=\"8\" r=\"5\"/><path d=\"M19 16v6\"/><path d=\"M22 19h-6\"/>","new add create follow subscribe"],"user-round-search":["<circle cx=\"10\" cy=\"8\" r=\"5\"/><path d=\"M2 21a8 8 0 0 1 10.434-7.62\"/><circle cx=\"18\" cy=\"18\" r=\"3\"/><path d=\"m22 22-1.9-1.9\"/>","person account contact find scan magnifier magnifying glass"],"user-round-x":["<path d=\"M2 21a8 8 0 0 1 11.873-7\"/><circle cx=\"10\" cy=\"8\" r=\"5\"/><path d=\"m17 17 5 5\"/><path d=\"m22 17-5 5\"/>","delete remove unfollow unsubscribe unavailable"],"user-search":["<circle cx=\"10\" cy=\"7\" r=\"4\"/><path d=\"M10.3 15H7a4 4 0 0 0-4 4v2\"/><circle cx=\"17\" cy=\"17\" r=\"3\"/><path d=\"m21 21-1.9-1.9\"/>","person account contact find scan magnifier magnifying glass"],"user-x":["<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><line x1=\"17\" x2=\"22\" y1=\"8\" y2=\"13\"/><line x1=\"22\" x2=\"17\" y1=\"8\" y2=\"13\"/>","delete remove unfollow unsubscribe unavailable"],"users":["<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><path d=\"M16 3.13a4 4 0 0 1 0 7.75\"/>","group people"],"users-round":["<path d=\"M18 21a8 8 0 0 0-16 0\"/><circle cx=\"10\" cy=\"8\" r=\"5\"/><path d=\"M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3\"/>","group people"],"utensils":["<path d=\"M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2\"/><path d=\"M7 2v20\"/><path d=\"M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7\"/>","fork knife cutlery flatware tableware silverware food restaurant meal breakfast dinner supper"],"utensils-crossed":["<path d=\"m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8\"/><path d=\"M15 15 3.3 3.3a4.2 4.2 0 0 0 0 6l7.3 7.3c.7.7 2 .7 2.8 0L15 15Zm0 0 7 7\"/><path d=\"m2.1 21.8 6.4-6.3\"/><path d=\"m19 5-7 7\"/>","fork knife cutlery flatware tableware silverware food restaurant meal breakfast dinner supper"],"utility-pole":["<path d=\"M12 2v20\"/><path d=\"M2 5h20\"/><path d=\"M3 3v2\"/><path d=\"M7 3v2\"/><path d=\"M17 3v2\"/><path d=\"M21 3v2\"/><path d=\"m19 5-7 7-7-7\"/>","electricity energy transmission line telegraph pole power lines phone"],"variable":["<path d=\"M8 21s-4-3-4-9 4-9 4-9\"/><path d=\"M16 3s4 3 4 9-4 9-4 9\"/><line x1=\"15\" x2=\"9\" y1=\"9\" y2=\"15\"/><line x1=\"9\" x2=\"15\" y1=\"9\" y2=\"15\"/>","code coding programming symbol calculate algebra x parentheses parenthesis brackets parameter ( )"],"vegan":["<path d=\"M16 8q6 0 6-6-6 0-6 6\"/><path d=\"M17.41 3.59a10 10 0 1 0 3 3\"/><path d=\"M2 2a26.6 26.6 0 0 1 10 20c.9-6.82 1.5-9.5 4-14\"/>","vegetarian fruitarian herbivorous animal rights diet"],"venetian-mask":["<path d=\"M18 11c-1.5 0-2.5.5-3 2\"/><path d=\"M4 6a2 2 0 0 0-2 2v4a5 5 0 0 0 5 5 8 8 0 0 1 5 2 8 8 0 0 1 5-2 5 5 0 0 0 5-5V8a2 2 0 0 0-2-2h-3a8 8 0 0 0-5 2 8 8 0 0 0-5-2z\"/><path d=\"M6 11c1.5 0 2.5.5 3 2\"/>","mask masquerade impersonate secret incognito"],"vibrate":["<path d=\"m2 8 2 2-2 2 2 2-2 2\"/><path d=\"m22 8-2 2 2 2-2 2 2 2\"/><rect width=\"8\" height=\"14\" x=\"8\" y=\"5\" rx=\"1\"/>","smartphone notification rumble haptic feedback screen"],"vibrate-off":["<path d=\"m2 8 2 2-2 2 2 2-2 2\"/><path d=\"m22 8-2 2 2 2-2 2 2 2\"/><path d=\"M8 8v10c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2\"/><path d=\"M16 10.34V6c0-.55-.45-1-1-1h-4.34\"/><line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\"/>","smartphone notification rumble haptic feedback notifications screen"],"video":["<path d=\"m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5\"/><rect x=\"2\" y=\"6\" width=\"14\" height=\"12\" rx=\"2\"/>","camera movie film recording motion picture camcorder reel"],"video-off":["<path d=\"M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196\"/><path d=\"M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2\"/><path d=\"m2 2 20 20\"/>","camera movie film"],"videotape":["<rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"/><path d=\"M2 8h20\"/><circle cx=\"8\" cy=\"14\" r=\"2\"/><path d=\"M8 12h8\"/><circle cx=\"16\" cy=\"14\" r=\"2\"/>","vhs movie film recording motion picture showreel cassette"],"view":["<path d=\"M21 17v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2\"/><path d=\"M21 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/><path d=\"M18.944 12.33a1 1 0 0 0 0-.66 7.5 7.5 0 0 0-13.888 0 1 1 0 0 0 0 .66 7.5 7.5 0 0 0 13.888 0\"/>","eye look"],"voicemail":["<circle cx=\"6\" cy=\"12\" r=\"4\"/><circle cx=\"18\" cy=\"12\" r=\"4\"/><line x1=\"6\" x2=\"18\" y1=\"16\" y2=\"16\"/>","phone cassette tape reel recording audio"],"volleyball":["<path d=\"M11.1 7.1a16.55 16.55 0 0 1 10.9 4\"/><path d=\"M12 12a12.6 12.6 0 0 1-8.7 5\"/><path d=\"M16.8 13.6a16.55 16.55 0 0 1-9 7.5\"/><path d=\"M20.7 17a12.8 12.8 0 0 0-8.7-5 13.3 13.3 0 0 1 0-10\"/><path d=\"M6.3 3.8a16.55 16.55 0 0 0 1.9 11.5\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>","beach sand net holiday vacation summer soccer football futbol kick pitch goal score bounce leather wool yarn knitting sewing thread embroidery textile"],"volume":["<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"/>","music sound mute speaker"],"volume-1":["<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"/><path d=\"M16 9a5 5 0 0 1 0 6\"/>","music sound speaker"],"volume-2":["<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"/><path d=\"M16 9a5 5 0 0 1 0 6\"/><path d=\"M19.364 18.364a9 9 0 0 0 0-12.728\"/>","music sound speaker"],"volume-off":["<path d=\"M16 9a5 5 0 0 1 .95 2.293\"/><path d=\"M19.364 5.636a9 9 0 0 1 1.889 9.96\"/><path d=\"m2 2 20 20\"/><path d=\"m7 7-.587.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298V11\"/><path d=\"M9.828 4.172A.686.686 0 0 1 11 4.657v.686\"/>","music sound mute speaker"],"volume-x":["<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"/><line x1=\"22\" x2=\"16\" y1=\"9\" y2=\"15\"/><line x1=\"16\" x2=\"22\" y1=\"9\" y2=\"15\"/>","music sound mute speaker"],"vote":["<path d=\"m9 12 2 2 4-4\"/><path d=\"M5 7c0-1.1.9-2 2-2h10a2 2 0 0 1 2 2v12H5V7Z\"/><path d=\"M22 19H2\"/>","vote poll ballot political social check tick"],"wallet":["<path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\"/><path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\"/>","money finance pocket"],"wallet-cards":["<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2\"/><path d=\"M3 11h3c.8 0 1.6.3 2.1.9l1.1.9c1.6 1.6 4.1 1.6 5.7 0l1.1-.9c.5-.5 1.3-.9 2.1-.9H21\"/>","money finance pocket credit purchase payment shopping retail consumer cc"],"wallet-minimal":["<path d=\"M17 14h.01\"/><path d=\"M7 7h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14\"/>","finance pocket"],"wallpaper":["<circle cx=\"8\" cy=\"9\" r=\"2\"/><path d=\"m9 17 6.1-6.1a2 2 0 0 1 2.81.01L22 15V5a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2\"/><path d=\"M8 21h8\"/><path d=\"M12 17v4\"/>","cover lock screen"],"wand":["<path d=\"M15 4V2\"/><path d=\"M15 16v-2\"/><path d=\"M8 9h2\"/><path d=\"M20 9h2\"/><path d=\"M17.8 11.8 19 13\"/><path d=\"M15 9h.01\"/><path d=\"M17.8 6.2 19 5\"/><path d=\"m3 21 9-9\"/><path d=\"M12.2 6.2 11 5\"/>","magic selection"],"wand-sparkles":["<path d=\"m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72\"/><path d=\"m14 7 3 3\"/><path d=\"M5 6v4\"/><path d=\"M19 14v4\"/><path d=\"M10 2v2\"/><path d=\"M7 8H3\"/><path d=\"M21 16h-4\"/><path d=\"M11 3H9\"/>","magic wizard magician"],"warehouse":["<path d=\"M22 8.35V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.35A2 2 0 0 1 3.26 6.5l8-3.2a2 2 0 0 1 1.48 0l8 3.2A2 2 0 0 1 22 8.35Z\"/><path d=\"M6 18h12\"/><path d=\"M6 14h12\"/><rect width=\"12\" height=\"12\" x=\"6\" y=\"10\"/>","storage logistics building"],"washing-machine":["<path d=\"M3 6h3\"/><path d=\"M17 6h.01\"/><rect width=\"18\" height=\"20\" x=\"3\" y=\"2\" rx=\"2\"/><circle cx=\"12\" cy=\"13\" r=\"5\"/><path d=\"M12 18a2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 1 0-5\"/>","tumble dryer amenities electronics cycle clothes rinse spin drum"],"watch":["<circle cx=\"12\" cy=\"12\" r=\"6\"/><polyline points=\"12 10 12 12 13 13\"/><path d=\"m16.13 7.66-.81-4.05a2 2 0 0 0-2-1.61h-2.68a2 2 0 0 0-2 1.61l-.78 4.05\"/><path d=\"m7.88 16.36.8 4a2 2 0 0 0 2 1.61h2.72a2 2 0 0 0 2-1.61l.81-4.05\"/>","clock time"],"waves":["<path d=\"M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\"/><path d=\"M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\"/><path d=\"M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\"/>","water sea sound hertz wavelength vibrate"],"waves-ladder":["<path d=\"M19 5a2 2 0 0 0-2 2v11\"/><path d=\"M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\"/><path d=\"M7 13h10\"/><path d=\"M7 9h10\"/><path d=\"M9 5a2 2 0 0 0-2 2v11\"/>","swimming water pool lifeguard ocean \ud83c\udf0a \ud83c\udfca\u200d\u2642\ufe0f \ud83c\udfca\u200d\u2640\ufe0f \ud83c\udfca \ud83e\udd7d"],"waypoints":["<circle cx=\"12\" cy=\"4.5\" r=\"2.5\"/><path d=\"m10.2 6.3-3.9 3.9\"/><circle cx=\"4.5\" cy=\"12\" r=\"2.5\"/><path d=\"M7 12h10\"/><circle cx=\"19.5\" cy=\"12\" r=\"2.5\"/><path d=\"m13.8 17.7 3.9-3.9\"/><circle cx=\"12\" cy=\"19.5\" r=\"2.5\"/>","indirection vpn virtual private network proxy connections bounce reroute path journey planner stops stations shared spread viral"],"webcam":["<circle cx=\"12\" cy=\"10\" r=\"8\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/><path d=\"M7 22h10\"/><path d=\"M12 22v-4\"/>","camera security"],"webhook":["<path d=\"M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2\"/><path d=\"m6 17 3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06\"/><path d=\"m12 6 3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 0 8\"/>","push api interface callback"],"webhook-off":["<path d=\"M17 17h-5c-1.09-.02-1.94.92-2.5 1.9A3 3 0 1 1 2.57 15\"/><path d=\"M9 3.4a4 4 0 0 1 6.52.66\"/><path d=\"m6 17 3.1-5.8a2.5 2.5 0 0 0 .057-2.05\"/><path d=\"M20.3 20.3a4 4 0 0 1-2.3.7\"/><path d=\"M18.6 13a4 4 0 0 1 3.357 3.414\"/><path d=\"m12 6 .6 1\"/><path d=\"m2 2 20 20\"/>","push api interface callback"],"weight":["<circle cx=\"12\" cy=\"5\" r=\"3\"/><path d=\"M6.5 8a2 2 0 0 0-1.905 1.46L2.1 18.5A2 2 0 0 0 4 21h16a2 2 0 0 0 1.925-2.54L19.4 9.5A2 2 0 0 0 17.48 8Z\"/>","mass heavy lead metal measure geometry scales balance"],"wheat":["<path d=\"M2 22 16 8\"/><path d=\"M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\"/><path d=\"M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\"/><path d=\"M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\"/><path d=\"M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z\"/><path d=\"M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\"/><path d=\"M15.47 13.47 17 15l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\"/><path d=\"M19.47 9.47 21 11l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L13 11l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\"/>","corn cereal grain gluten"],"wheat-off":["<path d=\"m2 22 10-10\"/><path d=\"m16 8-1.17 1.17\"/><path d=\"M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\"/><path d=\"m8 8-.53.53a3.5 3.5 0 0 0 0 4.94L9 15l1.53-1.53c.55-.55.88-1.25.98-1.97\"/><path d=\"M10.91 5.26c.15-.26.34-.51.56-.73L13 3l1.53 1.53a3.5 3.5 0 0 1 .28 4.62\"/><path d=\"M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z\"/><path d=\"M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\"/><path d=\"m16 16-.53.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.49 3.49 0 0 1 1.97-.98\"/><path d=\"M18.74 13.09c.26-.15.51-.34.73-.56L21 11l-1.53-1.53a3.5 3.5 0 0 0-4.62-.28\"/><line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\"/>","corn cereal grain gluten free allergy intolerance diet"],"whole-word":["<circle cx=\"7\" cy=\"12\" r=\"3\"/><path d=\"M10 9v6\"/><circle cx=\"17\" cy=\"12\" r=\"3\"/><path d=\"M14 7v8\"/><path d=\"M22 17v1c0 .5-.5 1-1 1H3c-.5 0-1-.5-1-1v-1\"/>","text selection letters characters font typography"],"wifi":["<path d=\"M12 20h.01\"/><path d=\"M2 8.82a15 15 0 0 1 20 0\"/><path d=\"M5 12.859a10 10 0 0 1 14 0\"/><path d=\"M8.5 16.429a5 5 0 0 1 7 0\"/>","connection signal wireless"],"wifi-high":["<path d=\"M12 20h.01\"/><path d=\"M5 12.859a10 10 0 0 1 14 0\"/><path d=\"M8.5 16.429a5 5 0 0 1 7 0\"/>","connection signal wireless"],"wifi-low":["<path d=\"M12 20h.01\"/><path d=\"M8.5 16.429a5 5 0 0 1 7 0\"/>","connection signal wireless"],"wifi-off":["<path d=\"M12 20h.01\"/><path d=\"M8.5 16.429a5 5 0 0 1 7 0\"/><path d=\"M5 12.859a10 10 0 0 1 5.17-2.69\"/><path d=\"M19 12.859a10 10 0 0 0-2.007-1.523\"/><path d=\"M2 8.82a15 15 0 0 1 4.177-2.643\"/><path d=\"M22 8.82a15 15 0 0 0-11.288-3.764\"/><path d=\"m2 2 20 20\"/>","disabled"],"wifi-zero":["<path d=\"M12 20h.01\"/>","connection signal wireless"],"wind":["<path d=\"M12.8 19.6A2 2 0 1 0 14 16H2\"/><path d=\"M17.5 8a2.5 2.5 0 1 1 2 4H2\"/><path d=\"M9.8 4.4A2 2 0 1 1 11 8H2\"/>","weather air blow"],"wind-arrow-down":["<path d=\"M10 2v8\"/><path d=\"M12.8 21.6A2 2 0 1 0 14 18H2\"/><path d=\"M17.5 10a2.5 2.5 0 1 1 2 4H2\"/><path d=\"m6 6 4 4 4-4\"/>","weather air pressure blow"],"wine":["<path d=\"M8 22h8\"/><path d=\"M7 10h10\"/><path d=\"M12 15v7\"/><path d=\"M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z\"/>","alcohol beverage bar drink glass sommelier vineyard winery"],"wine-off":["<path d=\"M8 22h8\"/><path d=\"M7 10h3m7 0h-1.343\"/><path d=\"M12 15v7\"/><path d=\"M7.307 7.307A12.33 12.33 0 0 0 7 10a5 5 0 0 0 7.391 4.391M8.638 2.981C8.75 2.668 8.872 2.34 9 2h6c1.5 4 2 6 2 8 0 .407-.05.809-.145 1.198\"/><line x1=\"2\" x2=\"22\" y1=\"2\" y2=\"22\"/>","alcohol beverage drink glass alcohol free abstinence abstaining teetotalism allergy intolerance"],"workflow":["<rect width=\"8\" height=\"8\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M7 11v4a2 2 0 0 0 2 2h4\"/><rect width=\"8\" height=\"8\" x=\"13\" y=\"13\" rx=\"2\"/>","action continuous integration ci automation devops network node connection"],"worm":["<path d=\"m19 12-1.5 3\"/><path d=\"M19.63 18.81 22 20\"/><path d=\"M6.47 8.23a1.68 1.68 0 0 1 2.44 1.93l-.64 2.08a6.76 6.76 0 0 0 10.16 7.67l.42-.27a1 1 0 1 0-2.73-4.21l-.42.27a1.76 1.76 0 0 1-2.63-1.99l.64-2.08A6.66 6.66 0 0 0 3.94 3.9l-.7.4a1 1 0 1 0 2.55 4.34z\"/>","invertebrate grub larva snake crawl wiggle slither pest control computer virus malware"],"wrap-text":["<line x1=\"3\" x2=\"21\" y1=\"6\" y2=\"6\"/><path d=\"M3 12h15a3 3 0 1 1 0 6h-4\"/><polyline points=\"16 16 14 18 16 20\"/><line x1=\"3\" x2=\"10\" y1=\"18\" y2=\"18\"/>","words lines break paragraph"],"wrench":["<path d=\"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z\"/>","account settings spanner diy toolbox build construction"],"x":["<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>","cancel close delete remove times clear math multiply multiplication"],"youtube":["<path d=\"M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17\"/><path d=\"m10 15 5-3-5-3z\"/>","logo social video play"],"zap":["<path d=\"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z\"/>","flash camera lightning electricity energy"],"zap-off":["<path d=\"M10.513 4.856 13.12 2.17a.5.5 0 0 1 .86.46l-1.377 4.317\"/><path d=\"M15.656 10H20a1 1 0 0 1 .78 1.63l-1.72 1.773\"/><path d=\"M16.273 16.273 10.88 21.83a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14H4a1 1 0 0 1-.78-1.63l4.507-4.643\"/><path d=\"m2 2 20 20\"/>","flash camera lightning electricity energy"],"zoom-in":["<circle cx=\"11\" cy=\"11\" r=\"8\"/><line x1=\"21\" x2=\"16.65\" y1=\"21\" y2=\"16.65\"/><line x1=\"11\" x2=\"11\" y1=\"8\" y2=\"14\"/><line x1=\"8\" x2=\"14\" y1=\"11\" y2=\"11\"/>","magnifying glass plus"],"zoom-out":["<circle cx=\"11\" cy=\"11\" r=\"8\"/><line x1=\"21\" x2=\"16.65\" y1=\"21\" y2=\"16.65\"/><line x1=\"8\" x2=\"14\" y1=\"11\" y2=\"11\"/>","magnifying glass plus"]};
  var axisLocks=new WeakSet();
  var editorTargets=new Map(), editorOpeners=new WeakMap();
  function objectKey(obj){var id=obj&&obj.qInfo&&obj.qInfo.qId;return typeof id==="string"&&id?id:"";}
  function registerEditor(id,host,eligible,open) {
    if(!id)return;
    editorTargets.forEach(function(entries,key){
      entries.forEach(function(entry,node){if(node.isConnected===false)entries.delete(node);});
      if(!entries.size)editorTargets.delete(key);
    });
    var matches=editorTargets.get(id);
    if(!matches){matches=new Map();editorTargets.set(id,matches);}
    matches.set(host,{eligible:eligible,open:open});
    if(editorTargets.size>100)editorTargets.delete(editorTargets.keys().next().value);
  }
  function forgetEditor(id,host) {
    var matches=editorTargets.get(id);
    if(!matches)return;
    matches.delete(host);
    if(!matches.size)editorTargets.delete(id);
  }
  function openFromSettings(data,section) {
    var entries=editorTargets.get(objectKey(data));
    if(!entries)return false;
    var usable=[];
    entries.forEach(function(entry,node){if(node.isConnected!==false&&entry.eligible())usable.push(entry);});
    // Do not route a property-panel action to a different sheet/object or
    // guess if an editor has mounted two live views with the same object ID.
    if(usable.length!==1)return false;
    return usable[0].open(typeof document!=="undefined"?document.activeElement:null,section);
  }
  // Only generate for one local aggregation over one field. Never splice arbitrary expressions.
  function priorYearFormula(raw,year){
    var match=/^\s*=?\s*(sum|count|avg|min|max)\s*\(\s*(distinct\s+)?(?:\[([^\[\]]+)\]|([a-zA-Z_\u05d0-\u05ea][a-zA-Z0-9_\u05d0-\u05ea]*))\s*\)\s*$/i.exec(raw||"");
    function field(x){
      return typeof x==="string"&&x.length<=120&&x===x.trim()&&/^[\w\u05d0-\u05ea][\w\u05d0-\u05ea .-]*$/.test(x)?"["+x+"]":"";
    }
    if(!match||match[2]&&!/^(count|sum|avg)$/i.test(match[1]))return "";
    var source=field(match[3]||match[4]),y=field(String(year||"").trim().replace(/^\[([^\[\]]+)\]$/,"$1"));
    if(!source||!y||source.toLowerCase()===y.toLowerCase())return "";
    var only="Only("+y+")", guard="GetSelectedCount("+y+")=1 and "+only+">=1001 and "+only+"<=9999 and Floor("+only+")="+only;
    var set="{$<"+y+"={$(=Num(Alt("+only+",0)-1,'0'))}>}";
    return "If("+guard+", "+match[1]+"("+set+" "+(match[2]?"DISTINCT ":"")+source+"))";
  }
  function bandInfo(d,cell,heb){
    if(!["higher","lower"].includes(d.mkpBandMode))return null;
    var low=fixedGoal(d.mkpBandLow), high=fixedGoal(d.mkpBandHigh), x=cellNumber(cell);
    if(!Number.isFinite(low)||!Number.isFinite(high)||low>=high)return null;
    var level=!Number.isFinite(x)?3:x<low?0:x<high?1:2;
    if(d.mkpBandMode==="lower"&&level!==3)level=2-level;
    var labels=[d.mkpBandBad,d.mkpBandMid,d.mkpBandGood];
    var defaults=heb?["דורש טיפול","במעקב","תקין","אין נתון"]:["Action needed","Watch","On track","No value"];
    var custom=labels[level];
    return {level:level,text:typeof custom==="string"&&custom.trim()?custom.trim().slice(0,45):defaults[level]};
  }
  function bandHtml(b){
    return b?'<span class="mkp-band mkp-band-'+b.level+'"><bdi>'+esc(b.text)+'</bdi></span>':"";
  }
  function ringInfo(actual,target,heb){
    if(!Number.isFinite(actual)||!Number.isFinite(target)||target<=0||actual<0)return null;
    var ratio=actual/target;
    if(!Number.isFinite(ratio)||!Number.isFinite(ratio*100))return null;
    var percent=ratio*100;
    return {fill:Math.min(100,percent),text:goalFormat(percent<1e10?Math.round(percent*10)/10:percent,heb,"plain",false)+"%"};
  }
  function ringHtml(g,heb){
    if(!g.ring)return "";
    return '<span class="mkp-ring" title="'+(heb?"ערך חלקי יעד":"Value divided by target")+'"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" stroke="#d8e4ec"/><circle cx="20" cy="20" r="16" stroke="var(--mkp-goal-fill)" pathLength="100" stroke-dasharray="'+g.ring.fill.toFixed(3)+' 100" transform="rotate(-90 20 20)"/></svg><bdi dir="ltr">'+esc(g.ring.text)+'</bdi></span>';
  }
  function detailTrend(series,heb){
    if(!Array.isArray(series))return "";
    var points=series.filter(Number.isFinite);
    if(points.length<2)return "";
    var lo=Math.min.apply(null,points),hi=Math.max.apply(null,points);
    var range=(heb?"מינימום ":"Min ")+goalFormat(lo,heb,"plain",false)+" · "+(heb?"מקסימום ":"Max ")+goalFormat(hi,heb,"plain",false);
    var scale=Math.max(Math.abs(lo),Math.abs(hi),1);
    return '<div class="mkp-trend-head"><strong>'+(heb?"מגמה לפי סדר התרשים":"Trend in chart order")+'</strong><span>'+points.length+' '+(heb?"ערכים":"values")+'</span></div>'+
      '<div dir="ltr">'+sparkSvg(series.map(function(v){return Number.isFinite(v)?v/scale:NaN;}),"area",58,"#097b75",2)+'</div><div class="mkp-range">'+esc(range)+'</div>';
  }
  function wireCardKeys(host,current){
    if(!host.querySelectorAll)return;
    var buttons=Array.from(host.querySelectorAll("button[data-idx]")).filter(function(b){return b.classList&&["mkb-click","mkb-info-button","mkb-sheet-button"].some(function(c){return b.classList.contains(c);});});
    buttons.forEach(function(button){
      button.addEventListener("keydown",function(e){move30(buttons,button,e,current);});
    });
  }
  function move30(buttons,button,e,current){
        if(!current()||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;
        var dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
        if(!dir&&e.key!=="Home"&&e.key!=="End")return;
        var candidates=buttons.filter(function(b){return !b.disabled&&b.getAttribute("data-idx")!==button.getAttribute("data-idx")&&b.getBoundingClientRect().width>0;});
        var same=candidates.filter(function(b){return b.classList.contains(button.classList.contains("mkb-click")?"mkb-click":button.classList.contains("mkb-info-button")?"mkb-info-button":"mkb-sheet-button");});
        if(same.length)candidates=same;
        var next=null,best=Infinity,here=button.getBoundingClientRect();
        if(!dir){
          var ends=buttons.filter(function(b){return (b===button||candidates.includes(b))&&!b.disabled;});
          next=ends[e.key==="Home"?0:ends.length-1];
        }else candidates.forEach(function(b){
          var rect=b.getBoundingClientRect(),x=rect.left+rect.width/2-here.left-here.width/2,y=rect.top+rect.height/2-here.top-here.height/2;
          var along=x*dir[0]+y*dir[1],cross=Math.abs(y*dir[0]-x*dir[1]);
          if(along<=2||cross>along*1.5)return;
          var score=along+cross*3;
          if(score<best){best=score;next=b;}
        });
        if(next&&next!==button){e.preventDefault();e.stopPropagation();next.focus();}
  }
  var GOAL_STYLES=["off","badge","bullet","full","ring"];
  var tooltipIds=new WeakMap(), tooltipSeq=0;
  var managerIds=new WeakMap(), managerSeq=0;
  var fitWatch29=new WeakMap(),instance29=new WeakMap(),conflict29=new WeakSet();
  // Host-local cache. Only rendered strings and live nodes survive a paint.
  var fast30=new WeakMap();
  function observer30(host,active){
    if(!host||!host.nodeType)return;
    var old=fitWatch29.get(host);
    if(!active){
      if(old)old.disconnect();
      fitWatch29.delete(host);return;
    }
    if(old)return;
    var w=host.clientWidth,h=host.clientHeight,timer=0,ro,mo;
    function update(){
      if(fitWatch29.get(host)!==handle)return;
      var x=host.clientWidth,y=host.clientHeight;
      if(x===w&&y===h)return;
      w=x;h=y;
      if(x&&y)fit28(host);
    }
    function enqueue(){
      if(!timer)timer=setTimeout(function(){timer=0;update();},18);
    }
    var handle={disconnect:function(){
      if(ro)ro.disconnect();if(mo)mo.disconnect();clearTimeout(timer);
    }};
    fitWatch29.set(host,handle);
    if(typeof ResizeObserver==="function"){ro=new ResizeObserver(enqueue);ro.observe(host);}
    if(typeof MutationObserver==="function"){
      mo=new MutationObserver(enqueue);
      mo.observe(host,{attributeFilter:["style","class","hidden"]});
    }
  }
  // Reuse the visual tree when the maximum changes. Verify the entire resulting
  // markup by replacing ONLY known dynamic slots in the previous markup.
  function barDiff30(node,source,target,bars,queue){
    if(!bars||!bars.length)return false;
    var cursor=0,tracks=0,scales=0;
    var next=source.replace(/(class="mkb-tile mg29-tile[^>]*? aria-label=")[^"]*"((?: title="[^"]*")?) style="/g,function(full,left,title){
      var b=bars[cursor++];if(!b)return full;
      return left+esc(b.hint)+'"'+(title?' title="'+esc(b.hint)+'"':'')+' style="';
    }).replace(/(<span class="mg29-track" aria-hidden="true"[^>]*><span style="background:[^"]*;width:)[\d.]+%/g,function(full,left){
      var b=bars[tracks++];return b?left+b.width:full;
    }).replace(/(<small class="mg29-scale"[^>]*>)[^<]*/g,function(full,left){
      var b=bars[scales++];return b?left+esc(b.text):full;
    });
    if(cursor!==bars.length||tracks!==cursor||next!==target||scales&&scales!==cursor)return false;
    var cells=node.querySelectorAll(".mg29-tile");
    if(cells.length!==cursor)return false;
    var pending=[];
    for(var k=0;k<cursor;k++){
      var tile=cells[k],bar=tile.querySelector(".mg29-track>span"),scale=tile.querySelector(".mg29-scale");
      if(!bar||!!scale!==!!scales)return false;
      pending.push({tile:tile,bar:bar,scale:scale,data:bars[k]});
    }
    pending.forEach(function(x){queue.push(x);});return true;
  }
  function adjust30(item){
    var t=item.tile,b=item.data;
    t.setAttribute("aria-label",b.hint);
    if(t.hasAttribute("title"))t.setAttribute("title",b.hint);
    item.bar.style.width=b.width;
    if(item.scale)item.scale.textContent=b.text;
  }
  function mount30(host,box,html,plan,fit,key,select,current,canPatch){
    var old=fast30.get(host),dirty=[],root=host.firstElementChild,patched=false;
    var width=host.clientWidth,height=host.clientHeight;
    var selector=plan.grouped?".mg29-card":".mkb-group .mkb-tile";
    if(old&&old.root===root&&old.key===key&&old.shell===plan.shell&&old.items.length===plan.items.length&&
       old.nodes.length===plan.items.length&&root.parentNode===host){
      var valid=true;
      for(var i=0;i<plan.items.length;i++){
        if(!root.contains(old.nodes[i])){valid=false;break;}
        if(plan.items[i]!==old.items[i])dirty.push(i);
      }
      var changes=[];
      if(valid&&plan.grouped&&dirty.length>1){
        dirty=dirty.filter(function(j){return !barDiff30(old.nodes[j],old.items[j],plan.items[j],plan.bars[j],changes);});
      }
      if(valid&&dirty.length<=Math.max(1,plan.items.length*.45)){
        var template=document.createElement("template");
        var replacements=dirty.map(function(j){
          template.innerHTML=plan.items[j];
          return template.content.firstElementChild;
        });
        if(replacements.every(function(x){return x&&x.matches(plan.grouped?".mg29-card":".mkb-tile");})){
          changes.forEach(adjust30);
          dirty.forEach(function(j,k){
            old.nodes[j].replaceWith(replacements[k]);old.nodes[j]=replacements[k];
          });
          if(fit){
            if(old.width!==width||old.height!==height||!old.fit||(!canPatch&&dirty.length))fit28(host);
            else if(dirty.length)fit28({querySelectorAll:function(s){
              return replacements.reduce(function(a,x){return a.concat(Array.from(x.querySelectorAll(s)));},[]);
            }});
          }
          var alert=root.querySelector(".mkb-action-status");if(alert&&alert.textContent)alert.textContent="";
          patched=true;
        }
      }
    }
    if(!patched){
      if(plan.grouped)html=plan.start+plan.items.join("")+plan.tail;
      else{
        var at=0,parts=[];
        for(var j=0;j<plan.frames.length;j+=2){
          parts.push(plan.frames[j]);
          var end=at+plan.frames[j+1];while(at<end)parts.push(plan.items[at++]);
        }
        html=parts.join("")+plan.tail;
      }
      box.html(html);root=host.firstElementChild;
      if(fit)fit28(host);
      old={root:root,nodes:Array.from(root.querySelectorAll(selector)),key:key,shell:plan.shell};
      fast30.set(host,old);
      root.addEventListener("click",function(e){
        var node=e.target.closest&&e.target.closest(".mkb-tile.mkb-click");
        if(node&&old.current()&&root.contains(node))old.select.call(node);
      });
      root.addEventListener("keydown",function(e){
        var button=e.target.closest&&e.target.closest("button[data-idx]");
        if(button&&old.current()&&/^(ArrowLeft|ArrowRight|ArrowUp|ArrowDown|Home|End)$/.test(e.key))
          move30(Array.from(root.querySelectorAll("button[data-idx]")),button,e,old.current);
      });
    }
    old.items=plan.items;old.fit=fit;old.width=width;old.height=height;old.current=current;old.select=select;
    observer30(host,fit);
  }
  var renders = new WeakMap();
  var propertyLoads = new WeakMap(), recentProperties=new WeakMap();
  function readProperties(host,api,layout,analysis){
    var id=objectKey(layout), hc=layout.qHyperCube, at=Date.now();
    var prior=recentProperties.get(host),reuse=analysis&&!!id;
    var signature="";
    if(reuse){
      try{signature=JSON.stringify([layout.props,hc.qMeasureInfo,hc.qDimensionInfo]);}
      catch(ignore){reuse=false;}
    }
    if(reuse&&prior&&prior.layout===layout&&prior.api===api&&prior.id===id&&prior.signature===signature&&
        at>=prior.start&&at-prior.start<120)return prior.promise;
    recentProperties.delete(host);
    var loading=propertyLoads.get(host);
    if(loading&&loading.api===api&&loading.layout===layout&&loading.signature===signature&&loading.analysis===analysis)return loading.promise;
    var promise;
    try{promise=Promise.resolve(api&&api.getProperties?api.getProperties():null).catch(function(){return null;});}
    catch(e){promise=Promise.resolve(null);}
    var entry={api:api,id:id,layout:layout,signature:signature,analysis:analysis,start:at,promise:promise};
    propertyLoads.set(host,entry);
    promise.then(function(props){
      if(propertyLoads.get(host)!==entry)return;
      propertyLoads.delete(host);
      if(reuse&&props&&compatibleLayout(layout,props)){
        recentProperties.set(host,entry);
        setTimeout(function(){if(recentProperties.get(host)===entry)recentProperties.delete(host);},120);
      }
    });
    return promise;
  }
  function mode(self){
    try{
      if(self && typeof self.inAnalysisState==="function"){
        var state=self.inAnalysisState();
        return state===true?"analysis":state===false?"edit":"unknown";
      }
      if(qlik && qlik.navigation && typeof qlik.navigation.getMode==="function")return qlik.navigation.getMode();
    }catch(e){}
    return "unknown";
  }
  var editingLocks = new WeakSet();
  var PRESETS={
    classic:{},
    ministry:{bg:"#edf4fc",value:"#144486",label:"#35506d",border:"#9ab4c8"},
    executive:{bg:"#172e50",value:"#ffffff",label:"#d9e7f8",border:"#3f5c80"},
    minimal:{bg:"#ffffff",value:"#1f2937",label:"#4b5563",border:"#e5e7eb"}
  };
  var STUDIO_COLORS=["background-color","color","border-color"];
  var STUDIO_PIXELS={"border-radius":[0,40,6],"border-width":[0,8,1],"padding":[0,32,8],"font-size":[8,120,32]};
  var STUDIO_SHADOWS={"Soft":"0 2px 8px #172e5026","Strong":"0 5px 16px #172e5040"};
  var DESIGN_MAX=24,DESIGN_SCHEMA="MultiKPI.Design/1";
  var DESIGN_PALETTE=[
    ["Lagoon","לגונה","#e2f6f0","#00675c","#275c56","#93d1c5",14,32,600,"none"],
    ["Ink","דיו","#172d4c","#ffffff","#caddf8","#304f70",12,34,700,"Soft"],
    ["Orchid","סחלב","#f1edff","#51359b","#634f8b","#cac1ed",18,32,700,"none"],
    ["Paper","נייר","#ffffff","#172e50","#47617a","#dce5ef",12,32,600,"Soft"],
    ["Apricot","משמש","#fff1df","#964211","#794629","#f6c895",14,30,700,"none"],
    ["Ocean","אוקיינוס","#e7f3ff","#114e9d","#2a5688","#abcdf6",8,32,600,"none"],
    ["Pine","אורן","#083e3d","#b6f8df","#def5ee","#1d6159",16,34,700,"Soft"],
    ["Rose","ורד","#fff0f2","#a22250","#823654","#efbfd0",14,32,600,"none"],
    ["Slate","צפחה","#263547","#f5f8fb","#cbd9e8","#47617b",6,30,600,"none"],
    ["Lime","ליים","#f2f8d9","#35540f","#495e23","#cbde91",18,34,700,"none"],
    ["Copper","נחושת","#452a27","#ffc99f","#fff0df","#805245",8,32,700,"Soft"],
    ["Compact","קומפקטי","#f4f7fa","#16314f","#3f5d77","#becdde",5,24,600,"none"]
  ];
  function templateCss(item){
    return rulesText({"background-color":item[2],color:item[3],"--mkp-title":item[4],"--mkp-symbol":item[3],"border-color":item[5],
      "border-width":"1px","border-style":"solid","border-radius":item[6]+"px",padding:item[6]===5?"5px":"10px",
      "font-size":item[7]+"px","font-weight":String(item[8]),"box-shadow":STUDIO_SHADOWS[item[9]]||"none"},"\n");
  }
  // Visual settings are data only. Never interpolate unvalidated display properties.
  var PARTS28=["title","value","second","icon"];
  var MAPS28=[[1,4,5,3],[1,4,7,2],[0,3,6,5],[2,5,8,3],[7,4,5,1]];
  function visual28(s){
    if(!s||typeof s!=="string"||s.length>3000)return null;
    var v;
    try{v=JSON.parse(s);}catch(e){return null;}
    function exact(o,keys){return o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).every(function(k){return keys.includes(k);});}
    function integer(n,a,b){return Number.isInteger(n)&&n>=a&&n<=b;}
    function hex(s){return typeof s==="string"&&/^#[0-9a-f]{6}$/i.test(s);}
    if(!exact(v,PARTS28.concat(["pos","fit","gap","paint","from","to","opacity","angle","gravity"]))||
       !Array.isArray(v.pos)||v.pos.length!==4||new Set(v.pos).size!==4||!v.pos.every(function(n){return integer(n,0,8);}))return null;
    if(v.fit!==undefined&&typeof v.fit!=="boolean"||v.gap!==undefined&&!integer(v.gap,0,18)||
       v.paint!==undefined&&!["inherit","solid","linear"].includes(v.paint)||
       v.from!==undefined&&!hex(v.from)||v.to!==undefined&&!hex(v.to)||
       v.opacity!==undefined&&!integer(v.opacity,0,100)||v.angle!==undefined&&!integer(v.angle,0,360)||
       v.gravity!==undefined&&!["start","center","end"].includes(v.gravity))return null;
    for(var i=0;i<PARTS28.length;i++){
      var z=v[PARTS28[i]];
      if(z===undefined)continue;
      if(!exact(z,["size","weight","color","source","limit","low","high"])||
          z.size!==undefined&&!integer(z.size,8,100)||
          z.weight!==undefined&&![400,500,600,700,800,900].includes(z.weight)||
          z.source!==undefined&&!["off","value","second"].includes(z.source)||
          z.limit!==undefined&&(!Number.isFinite(z.limit)||Math.abs(z.limit)>1e15)||
          ["color","low","high"].some(function(k){return z[k]!==undefined&&!hex(z[k]);}))return null;
    }
    return v;
  }
  function move28(v,i,n){
    var j=v.pos.indexOf(n);
    if(j>=0)v.pos[j]=v.pos[i];v.pos[i]=n;
  }
  function ink28(part,a,b,fallback){
    var x=part.source==="value"?a:part.source==="second"?b:NaN;
    return Number.isFinite(x)?(x<(part.limit||0)?part.low||"#b42342":part.high||"#08765d"):part.color||fallback;
  }
  function surface28(v){
    if(!v)return "";
    function mix(c){return "rgba("+[1,3,5].map(function(i){return parseInt(c.slice(i,i+2),16);}).join(",")+","+(v.opacity===undefined?1:v.opacity/100)+")";}
    var a=mix(v.from||"#eef6ff"),b=mix(v.to||"#d7f2ea");
    var bg=v.paint==="solid"?a:v.paint==="linear"?"linear-gradient("+(v.angle===undefined?135:v.angle)+"deg,"+a+","+b+")":"";
    return (bg?"background:"+bg+";":"")+"justify-content:"+(v.gravity==="start"?"flex-start":v.gravity==="end"?"flex-end":"center")+";";
  }
  function compose28(v,x){
    var bands=[[],[],[]],g=x.goal,secondaryLine="";
    function piece(key,html,size,weight,fallback){
      if(!html)return;
      var z=v[key]||{},pos=v.pos[PARTS28.indexOf(key)],color=ink28(z,x.amount,x.base,fallback);
      var px=z.size||size;
      var style="color:"+color+";--mv-base:"+px+"px;font-weight:"+(z.weight||weight)+";";
      if(key==="icon")html=iconSvg(html,px,color);
      const section='<span data-mv-part="'+key+'" style="'+esc(style)+'" dir="auto">'+html+'</span>';
      if(key==="second"&&g.below332){
        secondaryLine='<div class="mv28-line mkb-compare" style="justify-content:center">'+section+'</div>';
        return;
      }
      bands[Math.floor(pos/3)].push({key:key,col:pos%3,html:section});
    }
    piece("title",x.title,x.labelSize,600,x.labelColor);
    piece("value",'<bdi>'+esc(x.value)+'</bdi>',x.size,x.weight||700,x.color);
    piece("icon",x.icon,x.iconSize,400,x.iconColor);
    if(g.ref){
      piece("second",'<bdi>'+esc(g.ref)+'</bdi>'+(g.refDelta?' <bdi>'+esc(g.refDelta)+'</bdi>':'')+'<small dir="auto">'+esc(g.refLabel)+'</small>',15,700,x.labelColor);
    }
    var gap=v.gap===undefined?4:v.gap;
    return '<div class="mv28" data-fit="'+(v.fit!==false?1:0)+'" dir="ltr" style="--mv-gap:'+gap+'px">'+bands.map(function(line){
      if(!line.length)return "";
      line.sort(function(a,b){return a.col-b.col;});
      var align=line.length===1?["flex-start","center","flex-end"][line[0].col]:line[0].col===0&&line[line.length-1].col===2?"space-between":line[0].col===0?"flex-start":"flex-end";
      const main=line.some(o=>o.key==="value");
      const below=main?secondaryLine:"";
      return '<div class="mv28-line" style="justify-content:'+align+'">'+line.map(function(o){return o.html;}).join("")+'</div>'+below;
    }).join("")+'</div>';
  }
  // Batch reads and writes. Only custom cards are measured and no Qlik request is made.
  function fit28(parent){
    if(!parent||!parent.querySelectorAll)return;
    fitGroups31(parent);
    var items=Array.from(parent.querySelectorAll('.mv28[data-fit="1"]'));
    if(!items.length)return;
    items.forEach(function(el){el.style.removeProperty("--mv-factor");});
    function reduce(){
      var writes=[];
      items.forEach(function(el){
        var tile=el.parentElement;
        if(!tile||!el.clientWidth||!tile.clientHeight)return;
        var factor=1,style=getComputedStyle(tile);
        var room=tile.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
        Array.from(tile.children).forEach(function(child){
          var st=getComputedStyle(child);
          if(st.position==="absolute"||st.display==="none")return;
          room-=(child===el?0:child.getBoundingClientRect().height)+(parseFloat(st.marginTop)||0)+(parseFloat(st.marginBottom)||0);
        });
        if(el.offsetHeight>0)factor=Math.min(factor,room/el.offsetHeight);
        Array.from(el.children).forEach(function(line){
          var width=Array.from(line.children).reduce(function(acc,child){
            return acc+child.getBoundingClientRect().width+(parseFloat(getComputedStyle(child).marginLeft)||0);
          },0);
          if(width>line.clientWidth)factor=Math.min(factor,line.clientWidth/width);
        });
        if(factor<1)writes.push([el,Math.max(0.22,(Number(el.style.getPropertyValue("--mv-factor"))||1)*factor*0.96)]);
      });
      writes.forEach(function(pair){pair[0].style.setProperty("--mv-factor",String(pair[1]));});
      return writes.length;
    }
    if(reduce())reduce();
  }
  function isDesign(obj){
    return obj&&typeof obj==="object"&&!Array.isArray(obj)&&(Object.keys(obj).sort().join(",")==="css,icon,name,spark"||Object.keys(obj).sort().join(",")==="css,icon,name,spark,visual"&&!!visual28(obj.visual))&&
      typeof obj.name==="string"&&obj.name.trim().length>0&&obj.name===obj.name.trim()&&obj.name.length<=56&&
      !/^(?:=)|\$\(|[<>\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(obj.name)&&
      typeof obj.css==="string"&&obj.css.length<=1500&&!parseStudio(obj.css).problems.length&&
      typeof obj.icon==="string"&&cleanIcon(obj.icon)!==null&&typeof obj.spark==="boolean";
  }
  function isDesignBook(items){
    return Array.isArray(items)&&items.length<=DESIGN_MAX&&items.every(isDesign)&&new Set(items.map(function(item){return item.name.toLowerCase();})).size===items.length;
  }
  function decodeDesign(body){
    if(typeof body!=="string"||body.length>16384)throw Error("Size");
    var packet=JSON.parse(body.replace(/^\uFEFF/,""));
    if(!packet||packet.schema!==DESIGN_SCHEMA||Object.keys(packet).sort().join(",")!=="design,schema"||!isDesign(packet.design))throw Error("Format");
    return packet.design;
  }
  function designPatch(settings,expected,index,patches,hasProps){
    var updates={};
    if(index.axis){
      if(settings.dimMode!==expected.dimMode||!["tiles","trend"].includes(index.axis.mode))throw Error("Dimension mode changed");
      updates.dimMode=index.axis.mode;
    }
    if(index.tip!==index.previousTip){
      if(!["enriched","panel","off","basic"].includes(index.tip)||settings.mkpTooltipMode!==expected.mkpTooltipMode)throw Error("Tooltip mode changed");
      updates.mkpTooltipMode=index.tip;
    }
    if(index.objectLinks!==undefined){
      var ol=index.objectLinks;
      if(!ol||typeof ol.mkpDetailsSheet!=="string"||(ol.mkpDetailsSheet&&!safeSheetId(ol.mkpDetailsSheet))||typeof ol.mkpDetailsSheetLabel!=="string"||ol.mkpDetailsSheetLabel.length>120)throw Error("Invalid link");
      ["mkpDetailsSheet","mkpDetailsSheetLabel"].forEach(function(k){
        if(settings[k]!==expected[k])throw Error("Navigation changed");
        if((expected[k]||"")!==ol[k])updates[k]=ol[k];
      });
    }
    if(index.library!==undefined){
      if(!isDesignBook(index.library)||!sameStudioObject(settings.mkpDesignLibrary,expected.mkpDesignLibrary))throw Error("Design library changed");
      updates.mkpDesignLibrary=index.library;
    }
    var x=index.extra32||{};
    ["mkpCss","mkpPreset","mkpDimPresets","mkpCatalogIcon","layoutMode"].forEach(function(k){
      if(x[k]===undefined)return;
      if(!sameStudioObject(settings[k],expected[k]))throw Error("Object changed");
      if(k==="mkpCss"&&parseStudio(x[k]).problems.length||k==="mkpPreset"&&!Object.hasOwn(PRESETS,x[k])||
         k==="mkpCatalogIcon"&&cleanIcon(x[k])===null||k==="layoutMode"&&x[k]!=="grouped"||
         k==="mkpDimPresets"&&(!Array.isArray(x[k])||x[k].length>8))throw Error("Invalid object setting");
      updates[k]=x[k];
    });
    var keys=Object.keys(updates);
    if(!keys.length)return;
    if(!hasProps)patches.push(patch("/props",updates,"add"));
    else keys.forEach(function(k){patches.push(patch("/props/"+k,updates[k],settings[k]===undefined?"add":"replace"));});
  }
  var CODE_VALUES={
    "color":["#144486","#ffffff","#00675c","#172e50","#aa3154"],"background-color":["#ffffff","#e2f6f0","#edf4fc","#172d4c"],
    "border-color":["#c9d6e4","#00796b","transparent"],"--mkp-title":["#2c4a69","#d9e9ff","#ffffff"],"--mkp-symbol":["#00685c","#144486","#ffffff"],
    "font-size":["24px","28px","32px","36px","42px"],"font-weight":["400","500","600","700","800","bold"],
    "border-width":["0","1px","2px","3px"],"border-radius":["0","6px","10px","14px","20px"],
    "border-style":["solid","none","dashed","dotted"],"padding":["0","4px","8px","12px","16px"],
    "letter-spacing":["0","1px","2px"],"opacity":["1","0.9","0.8","0.7"],"text-align":["start","center","end","left","right"],
    "box-shadow":["none",STUDIO_SHADOWS.Soft,STUDIO_SHADOWS.Strong]
  };
  function codeCompletion(text,cursor,force){
    var left=text.slice(0,cursor),start=left.lastIndexOf(";")+1,fragment=left.slice(start),colon=fragment.indexOf(":");
    var prop=colon<0?"":fragment.slice(0,colon).trim().toLowerCase(),typed=fragment.slice(colon+1).trim().toLowerCase();
    var pool=colon<0?Object.keys(CODE_VALUES):Object.prototype.hasOwnProperty.call(CODE_VALUES,prop)?CODE_VALUES[prop]:[];
    if(!force&&!typed&&colon<0)return null;
    var values=pool.filter(function(x){return x.startsWith(typed)&&x!==typed;});
    if(!values.length)return null;
    var from=cursor-fragment.slice(colon+1).trimStart().length;
    var after=text.slice(cursor),tail=after.match(colon<0?/^[\w-]*/:/^[^;\n]*/)[0],end=cursor+tail.length;
    return {values:values,from:from,to:end,suffix:colon<0?(/^\s*:/.test(text.slice(end))?"":": "):text[end]===";"?"":";"};
  }
  function parseStudio(raw){
    var rules=Object.create(null), problems=[];
    if(raw==null||raw==="")return {rules:rules,problems:problems};
    if(typeof raw!=="string"||raw.length>1500)return {rules:rules,problems:["limit"]};
    raw.split(";").forEach(function(chunk){
      if(!chunk.trim())return;
      var colon=chunk.indexOf(":"),name=colon>0?chunk.slice(0,colon).trim().toLowerCase():"",value=colon>0?chunk.slice(colon+1).trim():"",ok=false;
      if(name==="padding"&&value==="0px")value="0";
      var px=/^(?:0|([1-9][0-9]{0,2})px)$/.exec(value), n=px?Number(px[1]||0):NaN;
      if(STUDIO_COLORS.indexOf(name)>=0||name==="--mkp-title"||name==="--mkp-symbol"){
        ok=!!safeColor(value);
        if(ok&&typeof window!=="undefined"&&window.CSS&&typeof window.CSS.supports==="function")ok=window.CSS.supports("color",value);
      }else if(Object.prototype.hasOwnProperty.call(STUDIO_PIXELS,name)){
        var limits=STUDIO_PIXELS[name];
        // Legacy declarations up to 49px remain readable; visual controls have
        // a smaller range for padding and border width.
        ok=n>=limits[0]&&n<=Math.max(limits[1],name==="font-size"?120:49);
      }else if(name==="letter-spacing")ok=n>=0&&n<50;
      else if(name==="opacity")ok=/^(?:1|0\.[3-9][0-9]?)$/.test(value);
      else if(name==="font-weight")ok=/^(?:normal|bold|[1-9]00)$/.test(value);
      else if(name==="text-align")ok=/^(?:start|end|left|right|center)$/.test(value);
      else if(name==="border-style")ok=/^(?:solid|dashed|dotted|none)$/.test(value);
      else if(name==="box-shadow")ok=value==="none"||value===STUDIO_SHADOWS.Soft||value===STUDIO_SHADOWS.Strong;
      if(ok)rules[name]=value;
      else problems.push(name.slice(0,35)||"?");
    });
    return {rules:rules,problems:problems};
  }
  function rulesText(rules,separator){
    return Object.keys(rules).map(function(k){return k+":"+rules[k]+";";}).join(separator||"");
  }
  function controlledCss(raw){return rulesText(parseStudio(raw).rules);}
  function visualCss(raw){
    var rules=parseStudio(raw).rules, out=rulesText(rules);
    if(rules.color)out+="--mkp-value-color:"+rules.color+";";
    if(rules["font-size"])out+="--mkp-value-size:"+rules["font-size"]+";";
    if(rules["font-weight"])out+="--mkp-value-weight:"+rules["font-weight"]+";";
    return out;
  }
  function cssMarkup(measures,heb){
    function l(en,he){return heb?he:en;}
    function opt(value,label){return '<option value="'+value+'">'+esc(label)+'</option>';}
    function color(key,label){return '<label><span>'+label+'</span><input type="color" data-css-rule="'+key+'"></label>';}
    function pixels(key,label){
      var limits=STUDIO_PIXELS[key];
      return '<label><span>'+label+' <output data-css-output="'+key+'"></output></span><input type="range" min="'+limits[0]+'" max="'+limits[1]+'" data-css-rule="'+key+'"></label>';
    }
    return '<details class="mkb-studio"><summary>'+l("CSS Studio","עיצוב כרטיסים")+'</summary>'+
      '<div class="mkb-studio-top"><label>'+l("Apply to","החל על")+' <select data-css-scope>'+opt("global",l("Whole object","כל האובייקט"))+
      measures.map(function(m,i){return opt(String(i),(i+1)+". "+(m.qFallbackTitle||l("Measure","מדד")));}).join("")+'</select></label>'+
      '<label data-css-theme-wrap>'+l("Theme","ערכת עיצוב")+' <select data-css-theme>'+
      ["classic","ministry","executive","minimal"].map(function(k){return opt(k,k[0].toUpperCase()+k.slice(1));}).join("")+'</select></label></div>'+
      '<div class="mkb-studio-grid"><div class="mkb-studio-controls">'+
      color("background-color",l("Background","רקע"))+color("color",l("Value color","צבע הערך"))+color("border-color",l("Border color","צבע המסגרת"))+
      pixels("border-radius",l("Corners","עיגול פינות"))+pixels("border-width",l("Border","עובי מסגרת"))+
      pixels("padding",l("Padding","ריווח פנימי"))+pixels("font-size",l("Value size","גודל הערך"))+
      '<label>'+l("Shadow","צל")+' <select data-css-shadow>'+opt("",l("Inherit","ברירת מחדל"))+opt("none",l("None","ללא"))+
      opt("Soft",l("Soft","עדין"))+opt("Strong",l("Strong","מודגש"))+'</select></label></div>'+
      '<div class="mkb-studio-sample"><p>'+l("Preview","תצוגה מקדימה")+'</p><div class="mkb-tile" data-css-sample>'+
      '<div class="mkb-label" data-css-sample-label dir="auto"></div><div class="mkb-value" data-css-sample-value dir="auto"></div></div>'+
      '<small>'+l("Sample card. Expressions may override the draft.","כרטיס לדוגמה. ביטויים עשויים לגבור על הטיוטה.")+'</small></div></div>'+
      '<label class="mkb-studio-code">'+l("Expert: card CSS declarations","מתקדם: הצהרות CSS לכרטיסים")+
      '<textarea data-css-raw rows="4" maxlength="1500" spellcheck="false" dir="ltr" placeholder="background-color: #edf4fc;"></textarea></label>'+
      '<div class="mkb-studio-actions"><button type="button" class="mkb-edit" data-css-reset>'+l("Clear draft","נקה טיוטה")+'</button>'+
      '<button type="button" class="mkb-edit" data-css-revert>'+l("Revert draft","בטל שינויים בטיוטה")+'</button>'+
      '<button type="button" class="mkb-edit mkb-primary" data-css-save disabled>'+l("Save style","שמור עיצוב")+'</button></div>'+
      '<p class="mkb-studio-status" role="status" data-css-status></p></details>';
  }
  function mountStudio(dialog,self,expected,p,tiles,current,heb,change){
    var studio=dialog.querySelector(".mkb-studio");if(!studio)return;
    function e(selector){return studio.querySelector(selector);}
    function l(en,he){return heb?he:en;}
    var scope=e("[data-css-scope]"), theme=e("[data-css-theme]"), raw=e("[data-css-raw]"),
      sample=e("[data-css-sample]"), label=e("[data-css-sample-label]"), value=e("[data-css-sample-value]"),
      save=e("[data-css-save]"), status=e("[data-css-status]"), shadow=e("[data-css-shadow]"), themeWrap=e("[data-css-theme-wrap]");
    if(!scope||!theme||!raw||!sample||!label||!value||!save||!status||!shadow||!themeWrap)return;
    var defs=expected.qHyperCubeDef&&expected.qHyperCubeDef.qMeasures||[], keys=Object.keys(PRESETS);
    var globalDraft=typeof p.mkpCss==="string"?p.mkpCss:"", globalTheme=keys.indexOf(p.mkpPreset)>=0?p.mkpPreset:"classic";
    var controls=Array.from(studio.querySelectorAll("[data-css-rule]"));
    var busy=false, loaded="", loadedTheme=globalTheme;
    function scopeIndex(){return scope.value==="global"?-1:Number(scope.value);}
    function allowed(){return current()&&dialog.open&&mode(self)==="edit";}
    function activeDef(i){return defs[i]&&defs[i].qDef||{};}
    function defaults(preset,tile){
      var t=PRESETS[preset]||PRESETS.classic;
      return {"background-color":tile&&tile.bg||t.bg||colorOf(p.bgColor,"#fafcff"),color:tile&&tile.valueColor||t.value||colorOf(p.valueColor,"#144486"),
        "border-color":t.border||colorOf(p.borderColor,"#d1d5db"),"border-radius":safeNum(p.radius,0,40,6)+"px",
        "border-width":p.showBorder===false?"0":"1px","border-style":p.showBorder===false?"none":"solid",
        "padding":"8px","font-size":safeNum(p.valueSize,10,120,32)+"px"};
    }
    function sampleRules(draft){
      var i=scopeIndex(), tile=i<0?tiles[0]:tiles.find(function(t){return t.measure===i;});
      var currentTheme=i<0?theme.value:globalTheme, rendered=defaults(currentTheme,tile);
      label.textContent=tile&&(tile.label||tile.sub)||l("Sample KPI","מדד לדוגמה");
      value.textContent=tile?String(tile.value):"12,458";
      [i<0?draft:globalDraft,i<0?activeDef(tile?tile.measure:0).mkpMeasureCss:draft,tile&&tile.dynamicCss].forEach(function(txt){
        Object.assign(rendered,parseStudio(txt).rules);
      });
      // The KPI label keeps its own font size; font-size and color control the value.
      sample.style.cssText=visualCss(rulesText(rendered));
      value.style.cssText="font-size:var(--mkp-value-size);color:var(--mkp-value-color);font-weight:var(--mkp-value-weight,650);";
      return rendered;
    }
    function render(note){
      var parsed=parseStudio(raw.value), resolved=sampleRules(raw.value);
      controls.forEach(function(control){
        var k=control.dataset.cssRule,v=resolved[k]||"";
        if(control.type==="color"){
          control.value=/^#[0-9a-f]{6}$/i.test(v)?v:"#000000";
        }else{
          var limits=STUDIO_PIXELS[k],n=Number.parseInt(v,10);
          control.value=String(Number.isFinite(n)?Math.max(limits[0],Math.min(limits[1],n)):limits[2]);
          var output=e('[data-css-output="'+k+'"]');if(output)output.textContent=parsed.rules[k]||"";
        }
      });
      var v=parsed.rules["box-shadow"];
      shadow.value=v===STUDIO_SHADOWS.Soft?"Soft":v===STUDIO_SHADOWS.Strong?"Strong":v==="none"?"none":"";
      raw.setAttribute("aria-invalid",parsed.problems.length?"true":"false");
      var dirty=raw.value!==loaded||(scopeIndex()<0&&theme.value!==loadedTheme);
      save.disabled=busy||!dirty||parsed.problems.length>0;
      status.textContent=parsed.problems.length?
        l("Ignored or unsupported: ","לא נתמך: ")+parsed.problems.slice(0,5).join(", "):
        note|| (dirty?l("Unsaved preview","תצוגה מקדימה שלא נשמרה"):"");
    }
    function load(){
      var i=scopeIndex();
      loaded=i<0?globalDraft:activeDef(i).mkpMeasureCss||"";
      loadedTheme=globalTheme;
      raw.value=loaded;theme.value=globalTheme;themeWrap.hidden=i>=0;
      render();
    }
    function setRule(key,value){
      var parsed=parseStudio(raw.value);
      if(parsed.problems.length){render();return;}
      if(value)parsed.rules[key]=value;
      else delete parsed.rules[key];
      raw.value=rulesText(parsed.rules,"\n");
      render();
    }
    controls.forEach(function(c){c.addEventListener("input",function(){
      var key=c.dataset.cssRule, val=c.type==="color"?c.value:(Number(c.value)===0?"0":c.value+"px");
      // A width picked by the user should be visible even on an object with borders off.
      if(key==="border-width"&&Number(c.value)>0&&!parseStudio(raw.value).problems.length){
        var parsed=parseStudio(raw.value);
        if(!parsed.rules["border-style"])parsed.rules["border-style"]="solid";
        raw.value=rulesText(parsed.rules,"\n");
      }
      setRule(key,val);
    });});
    shadow.addEventListener("change",function(){setRule("box-shadow",STUDIO_SHADOWS[shadow.value]||shadow.value);});
    raw.addEventListener("input",function(){render();});
    scope.addEventListener("change",load);
    theme.addEventListener("change",function(){render();});
    e("[data-css-reset]").addEventListener("click",function(){raw.value="";if(scopeIndex()<0)theme.value="classic";render();});
    e("[data-css-revert]").addEventListener("click",load);
    save.addEventListener("click",function(event){
      event.stopPropagation();if(!allowed()||save.disabled)return;
      var i=scopeIndex(), parsed=parseStudio(raw.value);
      if(parsed.problems.length)return;
      var css=rulesText(parsed.rules,"\n"), selectedTheme=theme.value;
      busy=true;render();
      Promise.resolve(change("style",{index:i,css:css,theme:selectedTheme})).then(function(ok){
        busy=false;
        if(!allowed())return;
        if(ok){
          // Fresh Qlik properties are required before another save, to keep
          // the optimistic conflict check effective if an editor races us.
          loaded=raw.value=css;loadedTheme=selectedTheme;render(l("Saved. If it does not refresh, reopen the manager.","נשמר. אם התצוגה לא מתעדכנת, פתח מחדש."));
        }else render(l("Not saved. Refresh the object and try again.","לא נשמר. רענן את האובייקט ונסה שוב."));
      },function(){busy=false;if(allowed())render(l("Not saved.","לא נשמר."));});
    });
    load();
  }
  function clientId(item){
    var id=item&&item.qDef&&item.qDef.cId;
    return typeof id==="string"&&id.trim()?id:"";
  }
  function newClientId(used){
    var n=0,id;
    do{id="mkp"+(++n).toString(36);}while(used.has(id));
    used.add(id);
    return id;
  }
  function cloneDef(def,active,index,cube){
    var out=JSON.parse(JSON.stringify(def));
    var occupied=new Set(active.concat(cube&&cube.qDimensions||[]).map(clientId).filter(Boolean));
    if(!out.qDef||typeof out.qDef!=="object"||Array.isArray(out.qDef))out.qDef={};
    out.qDef.cId=newClientId(occupied);
    return out;
  }
  function identityFixes(cube){
    var dims=cube&&Array.isArray(cube.qDimensions)?cube.qDimensions:[],
      measures=cube&&Array.isArray(cube.qMeasures)?cube.qMeasures:[];
    var occupied=new Set(dims.concat(measures).map(clientId).filter(Boolean)), visited=new Set(), changes=[];
    function check(entries,group){
      entries.forEach(function(item,i){
        if(!item||typeof item!=="object"||Array.isArray(item))return;
        var id=clientId(item);
        if(id&&!visited.has(id)){visited.add(id);return;}
        var generated=newClientId(occupied), prefix="/qHyperCubeDef/"+group+"/"+i+"/qDef";
        if(!item.qDef||typeof item.qDef!=="object"||Array.isArray(item.qDef)){
          changes.push(patch(prefix,{cId:generated},item.qDef===undefined?"add":"replace"));
        }else{
          changes.push(patch(prefix+"/cId",generated,Object.prototype.hasOwnProperty.call(item.qDef,"cId")?"replace":"add"));
        }
        visited.add(generated);
      });
    }
    check(dims,"qDimensions");check(measures,"qMeasures");
    return changes;
  }
  function safeSheetId(id){
    return typeof id==="string"&&/^[a-z0-9_-]{1,128}$/i.test(id.trim())?id.trim():"";
  }
  function goToSheet(self,id,current){
    id=safeSheetId(id);
    if(!id||!current()||mode(self)!=="analysis"||!qlik||!qlik.navigation||typeof qlik.navigation.gotoSheet!=="function"){
      return Promise.resolve(false);
    }
    try{
      return Promise.resolve(qlik.navigation.gotoSheet(id)).then(function(result){return !!(result&&result.success===true);},function(){return false;});
    }catch(e){return Promise.resolve(false);}
  }
  function safeDimension(d){
    return !!(d&&typeof d==="object"&&!Array.isArray(d)&&(
      typeof d.qLibraryId==="string"&&d.qLibraryId.trim()||
      d.qDef&&Array.isArray(d.qDef.qFieldDefs)&&d.qDef.qFieldDefs.some(function(f){return typeof f==="string"&&f.trim();})));
  }
  function axisLabel(d,fallback) {
    return d&&d.qDef&&(d.qDef.qLabel||(d.qDef.qFieldLabels||[])[0]||(d.qDef.qFieldDefs||[])[0])||fallback;
  }
  function activeAxis(p){
    var k=p&&p.mkpActiveAxis;
    return /^p[0-7]$/.test(k)?k:"";
  }
  function variants(p){return p&&Array.isArray(p.mkpDimPresets)?p.mkpDimPresets.slice(0,8):[];}
  function axisOptions(p,expected){
    var cube=expected&&expected.qHyperCubeDef;
    if(!cube||!Array.isArray(cube.qDimensions)||cube.qDimensions.length!==1||!safeDimension(cube.qDimensions[0]))return [];
    return variants(expected.props).map(function(d,i){return {dim:d,key:"p"+i,index:i};}).filter(function(x){return safeDimension(x.dim);});
  }
  function switchAxis(self,host,layout,expected,key,current) {
    var api=self.backendApi, old=expected&&expected.qHyperCubeDef,p=layout.props||{};
    if(!api||typeof api.getProperties!=="function"||typeof api.applyPatches!=="function"||
       !current()||mode(self)!=="analysis"||axisLocks.has(host)||
       !old||!Array.isArray(old.qDimensions)||old.qDimensions.length!==1||!safeDimension(old.qDimensions[0])||
       (key!=="base"&&(p.mkpAxisSwitcher!==true||!/^p[0-7]$/.test(key))))return Promise.resolve(false);
    axisLocks.add(host);
    return Promise.resolve().then(function(){return api.getProperties();}).then(function(fresh){
      if(!current()||mode(self)!=="analysis")return false;
      var cube=fresh&&fresh.qHyperCubeDef, saved=(fresh&&fresh.props)||{}, prior=(expected&&expected.props)||{};
      if(!cube||JSON.stringify(cube.qDimensions)!==JSON.stringify(old.qDimensions)||
         JSON.stringify(cube.qMeasures)!==JSON.stringify(old.qMeasures)||
         JSON.stringify(variants(saved))!==JSON.stringify(variants(prior))||
         (key!=="base"&&saved.mkpAxisSwitcher!==true))return false;
      var index=key==="base"?-1:Number(key.slice(1));
      var dim=key==="base"?cube.qDimensions[0]:variants(saved)[index];
      if(!safeDimension(dim))return false;
      if(key!=="base"){
        dim=JSON.parse(JSON.stringify(dim));
        var occupied=new Set((cube.qMeasures||[]).concat(cube.qDimensions).map(clientId).filter(Boolean));
        var n=0,cid;
        do{cid="mkpAxis"+(index+1).toString(36)+"_"+(++n).toString(36);}while(occupied.has(cid));
        if(!dim.qDef||typeof dim.qDef!=="object"||Array.isArray(dim.qDef))dim.qDef={};
        dim.qDef.cId=cid;
      }
      // Both patches are session-only. Reset overlays the saved dimension, so
      // unrelated soft patches from other parts of Qlik are left untouched.
      recentProperties.delete(host);
      return Promise.resolve(api.applyPatches([
        patch("/qHyperCubeDef/qDimensions",[dim]),
        patch("/props/mkpActiveAxis",key,Object.prototype.hasOwnProperty.call(p,"mkpActiveAxis")?"replace":"add")
      ],true)).then(function(){return true;});
    }).then(function(ok){axisLocks.delete(host);return ok;},function(){axisLocks.delete(host);return false;});
  }
  function wireInteractions(host,$element,self,layout,expected,tiles,current,heb){
    function tell(s){
      var target=$element.find(".mkb-action-status");
      if(target&&typeof target.text==="function")target.text(s);
    }
    $element.find(".mkb-axis-select").on("change",function(event){
      if(event)event.stopPropagation();
      var control=this, key=control.value, prior=activeAxis(layout.props)||"base";
      if(key===prior||control.disabled)return;
      control.disabled=true;
      return switchAxis(self,host,layout,expected,key,current).then(function(ok){
        if(current()){
          control.disabled=false;
          control.value=ok?key:prior;
          tell(ok?(heb?"הציר עודכן להפעלה זו.":"Axis changed for this session."):
            (heb?"לא ניתן להחליף את הציר.":"The axis could not be changed."));
        }
        return ok;
      });
    });
    $element.find(".mkb-sheet-button").on("click",function(event){
      if(event){event.preventDefault();event.stopPropagation();}
      var i=keyOf(this,"idx"), t=i==null||i===""?null:tiles[Number(i)];
      var id=i==null||i===""?safeSheetId(layout.props&&layout.props.mkpDetailsSheet):t&&t.sheet;
      return goToSheet(self,id,current).then(function(ok){
        if(!ok&&current())tell(heb?"לא ניתן לפתוח את הגיליון.":"This sheet could not be opened.");
        return ok;
      });
    });
  }
  function orderPatches(cube,from,to){
    var d=cube.qDimensions.length,m=cube.qMeasures.length,n=d+m;
    if((cube.qMode&&cube.qMode!=="S")||!Number.isInteger(from)||!Number.isInteger(to)||
       from<0||to<0||from>=m||to>=m||from===to)throw Error("Invalid move");
    var columns=cube.qColumnOrder, sort=cube.qInterColumnSortOrder;
    if(Array.isArray(columns)&&columns.length&&
       (columns.length!==n||columns.some(function(c,i){return c!==i;})))throw Error("Custom column order");
    if(sort!==undefined&&(!Array.isArray(sort)||
       sort.some(function(c){return !Number.isInteger(c)||c<0||c>=n;})||new Set(sort).size!==sort.length))throw Error("Unknown sort order");
    var permutation=Array.from({length:m},function(_,i){return i;});
    permutation.splice(to,0,permutation.splice(from,1)[0]);
    var lookup=Array.from({length:m});
    permutation.forEach(function(old,i){lookup[old]=i;});
    var root="/qHyperCubeDef";
    var sorted=permutation.map(function(i){return cube.qMeasures[i];});
    var patches=[patch(root+"/qMeasures",sorted)];
    // Sort priority follows the original measure rather than its old index.
    // With default sort, explicitly preserve the previous column priority.
    var ordering=Array.isArray(sort)&&sort.length?sort:Array.from({length:n},function(_,i){return i;});
    var revised=ordering.map(function(col){return col<d?col:d+lookup[col-d];});
    if(JSON.stringify(revised)!==JSON.stringify(sort))patches.push(patch(root+"/qInterColumnSortOrder",revised,sort===undefined?"add":"replace"));
    return patches;
  }
  function portablePaint(def){
    var safe={};
    if(!def||typeof def!=="object")return safe;
    if(def.mkpBarColor29&&studioValid("mkpBarColor29",def.mkpBarColor29))safe.mkpBarColor29=def.mkpBarColor29;
    if(def.mkpVisual===""||visual28(def.mkpVisual))safe.mkpVisual=def.mkpVisual;
    if(typeof def.mkbSparkline==="boolean")safe.mkbSparkline=def.mkbSparkline;
    var icon=cleanIcon(def.mkpCatalogIcon);
    if(icon!==null)safe.mkpCatalogIcon=icon;
    if(def.mkbIcon==="none"||typeof def.mkbIcon==="string"&&Object.prototype.hasOwnProperty.call(ICONS,def.mkbIcon))safe.mkbIcon=def.mkbIcon;
    if(typeof def.mkpMeasureCss==="string"){
      var css=controlledCss(def.mkpMeasureCss);
      if(css||def.mkpMeasureCss==="")safe.mkpMeasureCss=css;
    }
    return safe;
  }
  function stylePatches(cube,targets,source){
    if(!Array.isArray(targets)||!targets.length||targets.length>MAX_MEASURES||new Set(targets).size!==targets.length||
       targets.some(function(i){return !Number.isInteger(i)||i<0||i>=cube.qMeasures.length||!cube.qMeasures[i];}))throw Error("Invalid targets");
    var style=portablePaint(source), keys=Object.keys(style), patches=[];
    if(!keys.length)throw Error("Empty paint");
    targets.forEach(function(i){
      var measure=cube.qMeasures[i], path="/qHyperCubeDef/qMeasures/"+i+"/qDef";
      if(!measure.qDef){patches.push(patch(path,style,"add"));return;}
      if(style.mkbIcon&&style.mkpCatalogIcon===undefined&&measure.qDef.mkpCatalogIcon){
        patches.push(patch(path+"/mkpCatalogIcon",""));
      }
      keys.forEach(function(k){
        if(measure.qDef[k]!==style[k])patches.push(patch(path+"/"+k,style[k],
          Object.prototype.hasOwnProperty.call(measure.qDef,k)?"replace":"add"));
      });
    });
    return patches;
  }
  function mountProductivity(dialog,expected,current,heb,change){
    var area=dialog.querySelector(".mkb-productivity");
    if(!area)return;
    function word(en,he){return heb?he:en;}
    var status=area.querySelector("[data-batch-status]"), selectAll=area.querySelector("[data-batch-all]"),
      apply=area.querySelector("[data-batch-apply]"), clear=area.querySelector("[data-batch-clear]");
    if(!status||!selectAll||!apply||!clear)return;
    var busy=false;
    function live(){return current()&&dialog.open;}
    function clipboard(){
      if(visualClipboard&&Date.now()-visualClipboard.time>CLIPBOARD_MS)visualClipboard=null;
      return visualClipboard;
    }
    function selected(){
      return Array.from(dialog.querySelectorAll(".mkb-style-target:checked")).filter(function(x){
        var row=x.closest("[data-measure]");return row&&!row.hidden;
      }).map(function(x){return Number(x.value);});
    }
    function controls(hint){
      var clip=clipboard(), count=selected().length;
      var visible=Array.from(dialog.querySelectorAll(".mkb-style-target")).filter(function(x){
        var row=x.closest("[data-measure]");return row&&!row.hidden;
      });
      var visibleCount=visible.filter(function(x){return x.checked;}).length;
      selectAll.checked=!!visible.length&&visible.length===visibleCount;
      selectAll.indeterminate=visibleCount>0&&visible.length!==visibleCount;
      status.textContent=hint||(clip?word("Style copied: ","העיצוב הועתק: ")+Object.keys(clip.style).length+
        word(" setting(s). Select targets."," הגדרות. בחר יעדים."):word("Copy a style, then select target measures.","העתק עיצוב ובחר מדדי יעד."));
      apply.textContent=word("Apply style","החל עיצוב")+" ("+count+")";apply.disabled=busy||!clip||!count;
      clear.disabled=busy||!clip;
    }
    dialog.addEventListener("change",function(evt){if(evt.target&&evt.target.classList&&evt.target.classList.contains("mkb-style-target"))controls();});
    selectAll.addEventListener("change",function(){
      dialog.querySelectorAll(".mkb-style-target").forEach(function(x){
        var row=x.closest("[data-measure]");if(row&&!row.hidden)x.checked=selectAll.checked;
      });
      controls();
    });
    dialog.addEventListener("input",function(evt){if(evt.target&&evt.target.classList&&evt.target.classList.contains("mkb-modal-search"))controls();});
    dialog.addEventListener("click",function(evt){
      var button=evt.target.closest&&evt.target.closest("[data-copy-paint]");
      if(!button||!live())return;
      var i=Number(button.dataset.copyPaint), list=expected.qHyperCubeDef&&expected.qHyperCubeDef.qMeasures||[];
      var style=portablePaint(list[i]&&list[i].qDef);
      if(!Object.keys(style).length){visualClipboard=null;controls(word("No custom card style to copy.","אין עיצוב מותאם להעתקה."));return;}
      visualClipboard={style:style,time:Date.now()};controls();
    });
    clear.addEventListener("click",function(){visualClipboard=null;controls();});
    apply.addEventListener("click",function(evt){
      evt.stopPropagation();
      if(!live()||apply.disabled||!clipboard())return;
      var count=selected();busy=true;controls();
      Promise.resolve(change("batch-style",{targets:count,style:visualClipboard.style})).then(function(ok){
        busy=false;if(live()){
          if(ok){dialog.querySelectorAll(".mkb-style-target").forEach(function(x){x.checked=false;});
            controls(word("Style applied.","העיצוב הוחל."));}
          else controls(word("Not saved. Reopen the manager and retry.","לא נשמר. פתח מחדש את מנהל המדדים."));
        }
      },function(){busy=false;if(live())controls(word("Not saved.","לא נשמר."));});
    });
    controls();
  }
  function patch(path,value,op){return {qPath:path,qOp:op||"replace",qValue:JSON.stringify(value)};}
  function keyOf(node, key) {return node.dataset ? node.dataset[key] : node.getAttribute("data-"+key);}
  var MAX_MEASURES=12, MAX_CANDIDATES=250;
  function measureKey(measure){
    var id=measure&&measure.qLibraryId, def=measure&&measure.qDef||{};
    if(typeof id==="string"&&id)return "master:"+id;
    if(typeof def.qDef!=="string"||!def.qDef.trim())return "";
    // The expression is exact except leading/trailing whitespace. Variants with
    // different labels, formatting or KPI presentation can both be useful.
    return "inline:"+JSON.stringify([def.qDef.trim(),def.qLabel||"",def.qLabelExpression||"",
      def.qNumFormat||null,def.qAggrFunc||"",def.qBrutalSum===true,def.mkbIcon||"",def.mkbSparkline,
      def.mkbTooltip||"",def.mkpMeasureCss||"",def.mkpBenchLabel||"",def.mkpDetailLabel1||"",def.mkpDetailLabel2||"",
      def.mkpRelativeDelta===true,def.mkpCatalogIcon||"",def.mkpGoalMode||"",def.mkpGoalSource||"",def.mkpFixedGoal||"",def.mkpGoalLabel||"",
      def.mkpGoalDirection||"",def.mkpNearPct||0,def.mkpFixedFormat||"",def.mkpCompareMode||"",def.mkpDetailsSheet||"",def.mkpBandMode,def.mkpBandLow,def.mkpBandHigh,def.mkpBandBad,def.mkpBandMid,def.mkpBandGood,def.mkpTipTrend,def.mkpVisual||"",def.mkpGroup31||"",measure.qAttributeExpressions||[]]);
  }
  function portableMeasure(item,own){
    if(!item||typeof item!=="object")return null;
    var def=item.qDef||{}, out={qDef:{}};
    if(typeof item.qLibraryId==="string"&&/^[a-z0-9_-]{1,128}$/i.test(item.qLibraryId))out.qLibraryId=item.qLibraryId;
    if(!out.qLibraryId&&!(typeof def.qDef==="string"&&def.qDef.trim()&&def.qDef.length<=24000))return null;
    ["qDef","qLabel","qLabelExpression","qDescription","qAggrFunc"].forEach(function(k){
      if(typeof def[k]==="string"&&def[k].length<=24000)out.qDef[k]=def[k];
    });
    if(typeof def.qBrutalSum==="boolean")out.qDef.qBrutalSum=def.qBrutalSum;
    if(def.qNumFormat&&typeof def.qNumFormat==="object"&&!Array.isArray(def.qNumFormat)){
      var fmt={};
      ["qType","qFmt","qDec","qThou"].forEach(function(k){
        if(typeof def.qNumFormat[k]==="string"&&def.qNumFormat[k].length<=500)fmt[k]=def.qNumFormat[k];
      });
      ["qnDec","qUseThou"].forEach(function(k){if(Number.isInteger(def.qNumFormat[k]))fmt[k]=def.qNumFormat[k];});
      if(Object.keys(fmt).length)out.qDef.qNumFormat=fmt;
    }
    if(own){
      ["mkbIcon","mkbTooltip","mkpMeasureCss","mkpBenchLabel","mkpDetailLabel1","mkpDetailLabel2",
       "mkpCatalogIcon","mkpGoalMode","mkpGoalSource","mkpFixedGoal","mkpGoalLabel","mkpGoalDirection","mkpFixedFormat","mkpCompareMode","mkpDetailsSheet"].forEach(function(k){if(typeof def[k]==="string"&&def[k].length<=1500)out.qDef[k]=def[k];});
      ["mkpBandMode","mkpBandLow","mkpBandHigh","mkpBandBad","mkpBandMid","mkpBandGood","mkpTipTrend","mkpVisual","mkpBarColor29","mkpGroup31","mkpName33","mkpDim33","mkpCaption33"].forEach(function(k){
        if(studioValid(k,def[k]))out.qDef[k]=def[k];
      });
      if(typeof def.mkbSparkline==="boolean")out.qDef.mkbSparkline=def.mkbSparkline;
      if(typeof def.mkpRelativeDelta==="boolean")out.qDef.mkpRelativeDelta=def.mkpRelativeDelta;
      if(typeof def.mkpNearPct==="number"&&isFinite(def.mkpNearPct))out.qDef.mkpNearPct=def.mkpNearPct;
      if(Array.isArray(item.qAttributeExpressions)){
        out.qAttributeExpressions=item.qAttributeExpressions.slice(0,11).map(function(a){
          return a&&validId33(a.qLibraryId)?{qLibraryId:a.qLibraryId,qExpression:""}:{qExpression:a&&typeof a.qExpression==="string"&&a.qExpression.length<=24000?a.qExpression:""};
        });
      }
    }
    return out;
  }
  function nativeKpiPair(first,second){
    if(!first||!first.qDef||!second||second.qLibraryId||!second.qDef||typeof second.qDef.qDef!=="string")return null;
    var expression=second.qDef.qDef.trim(),fmt=second.qDef.qNumFormat||{};
    if(!expression)return null;
    if(typeof fmt.qFmt==="string"&&/^[0#, .%]+$/.test(fmt.qFmt)&&fmt.qFmt.includes("%")){
      var mask=fmt.qFmt.replace(/'/g,"''");
      expression="Num("+expression.replace(/^=\s*/,"")+", '"+mask+"')";
    }
    if(expression.length>24000)return null;
    var copy=JSON.parse(JSON.stringify(first));
    copy.qDef.mkpCompareMode="beside";
    var label=second.qDef.qLabel;
    if(typeof label==="string"&&!/^[=]|\$\(/.test(label.trim()))copy.qDef.mkpBenchLabel=label.slice(0,160);
    copy.qAttributeExpressions=Array.from({length:8},function(_,i){return {qExpression:i===7?expression:""};});
    return copy;
  }
  function objectCandidates(model,id,selfId){
    if(id===selfId)throw Error("same");
    var props=model&&(model.properties||model.qProp||model);
    var cube=props&&props.qHyperCubeDef;
    if(!cube||!Array.isArray(cube.qMeasures)||!cube.qMeasures.length)throw Error("no-measures");
    var own=props.visualization==="MultiKpiBar"||props.qInfo&&props.qInfo.qType==="MultiKpiBar";
    var native=(props.visualization==="kpi"||props.qInfo&&props.qInfo.qType==="kpi");
    var entries=cube.qMeasures.slice(0,MAX_CANDIDATES).map(function(raw,i){
      var def=portableMeasure(raw,own);
      return {label: raw&&raw.qDef&&raw.qDef.qLabel|| (def&&def.qLibraryId)||("#"+(i+1)),
        detail:def&&def.qDef.qDef||"",def:def};
    });
    return {state:cube.qStateName||props.qStateName||"$",count:cube.qMeasures.length,items:entries,native:native,pair:native&&entries.length===2?nativeKpiPair(entries[0].def,entries[1].def):null};
  }
  function portableLegacyDimension(raw){
    if(!safeDimension(raw))return null;
    var def=raw.qDef||{}, out={qDef:{}};
    if(typeof raw.qLibraryId==="string"&&/^[a-z0-9_-]{1,128}$/i.test(raw.qLibraryId)){
      out.qLibraryId=raw.qLibraryId;
    }else{
      var fields=def.qFieldDefs;
      if(!Array.isArray(fields)||fields.length!==1||typeof fields[0]!=="string"||!fields[0].trim()||fields[0].length>4000)return null;
      // Do not flatten a drill-down or cyclic dimension to one arbitrary field.
      if(def.qGrouping&&def.qGrouping!=="N")return null;
      out.qDef.qFieldDefs=[fields[0]];
    }
    if(Array.isArray(def.qFieldLabels)&&typeof def.qFieldLabels[0]==="string")out.qDef.qFieldLabels=[def.qFieldLabels[0].slice(0,500)];
    if(typeof def.qLabel==="string")out.qDef.qLabel=def.qLabel.slice(0,500);
    if(typeof def.qReverseSort==="boolean")out.qDef.qReverseSort=def.qReverseSort;
    if(typeof raw.qNullSuppression==="boolean")out.qNullSuppression=raw.qNullSuppression;
    return out;
  }
  function legacyStyle(props) {
    var roots=[props,props.props,props.settings,props.appearance];
    var keys=["css","customCss","customCSS","qCustomCss"];
    for(var i=0;i<roots.length;i++){
      if(!roots[i]||typeof roots[i]!=="object")continue;
      for(var j=0;j<keys.length;j++){
        var raw=roots[i][keys[j]];
        if(typeof raw!=="string"||!raw.trim())continue;
        if(/[{}@<>]|url\s*\(/i.test(raw))return {css:"",skipped:true};
        var parsed=parseStudio(raw);
        return {css:rulesText(parsed.rules,"\n"),skipped:parsed.problems.length>0};
      }
    }
    return {css:"",skipped:false};
  }
  function legacyCandidates(model,id,selfId){
    var props=model&&(model.properties||model.qProp||model)||{}, type=props.visualization||props.qInfo&&props.qInfo.qType;
    if(type!=="qlik-multi-kpi")throw Error("not-legacy");
    var result=objectCandidates(model,id,selfId), cube=props.qHyperCubeDef;
    var dims=Array.isArray(cube.qDimensions)?cube.qDimensions:[];
    var dim=dims.length===1?portableLegacyDimension(dims[0]):null;
    var styles=legacyStyle(props);
    result.legacy={dim:dim,dimCount:dims.length,css:styles.css,skippedCss:styles.skipped,
      hasConditions:!!(cube.qCalcCond||cube.qCalcCondition&&cube.qCalcCondition.qCond||cube.qStateName&&cube.qStateName!=="$")};
    return result;
  }
  function catalog33(app,kind){
    const measure=kind==="masters",prop=measure?"qMeasureList":"qDimensionList";
    return new Promise(function(resolve,reject){
      let done=false,id="",released=false;
      const timer=setTimeout(()=>finish(null),9000);
      function dispose(){
        if(!done||!id||released)return;
        released=true;try{Promise.resolve(app.destroySessionObject(id)).catch(()=>{});}catch(e){}
      }
      function finish(rows){
        if(done)return;done=true;clearTimeout(timer);dispose();
        if(!Array.isArray(rows)){reject(Error("List unavailable"));return;}
        const seen=new Set();
        resolve(rows.map(r=>{
          const key=r&&r.qInfo&&r.qInfo.qId;
          if(!validId33(key)||seen.has(key))return null;
          seen.add(key);
          return {id:key,label:String(r.qMeta&&r.qMeta.title||r.qData&&(r.qData.title||r.qData.qLabel)||key)};
        }).filter(Boolean));
      }
      function accept(reply){
        const x=reply&&(reply.layout||reply.qLayout||reply);
        if(!x)return;
        id=id||(x.qInfo&&x.qInfo.qId)||reply.id;
        if(done){dispose();return;}
        if(x[prop]&&Array.isArray(x[prop].qItems))finish(x[prop].qItems);
      }
      try{
        if(!app||typeof app.destroySessionObject!=="function")throw Error();
        Promise.resolve(app.getList(measure?"MeasureList":"DimensionList",accept)).then(accept,()=>finish(null));
      }catch(e){finish(null);}
    });
  }
  function oneMasterList(app){
    return catalog33(app,"masters").then(rows=>({count:rows.length,items:rows.map(r=>({def:portableMeasure({qLibraryId:r.id},false),detail:"",label:r.label}))}));
  }
  function validId33(id){return typeof id==="string"&&/^[a-z0-9_-]{1,128}$/i.test(id);}
  function attrLink33(entry,i){
    const a=entry&&entry.qAttributeExpressions&&entry.qAttributeExpressions[i];
    return a&&validId33(a.qLibraryId)?a.qLibraryId:"";
  }
  function cellText33(c){
    if(!c||c.qIsNull||c.qIsEmpty)return "—";
    if(c.qText!=null&&String(c.qText).trim()!=="")return String(c.qText);
    return Number.isFinite(cellNumber(c))?String(c.qNum):"—";
  }
  // A draft never holds a writable engine model. Entries retain the source
  // position for sort remapping. Only the validated draft rows are sent.
  var measureClip=null,measureClipTimer=null;
  function clearMeasureClip(){
    clearTimeout(measureClipTimer);measureClipTimer=null;measureClip=null;
  }
  function editableCaption(entry){
    var def=entry&&entry.qDef;
    return !!(def&&!entry.qLibraryId&&!def.qLabelExpression&&
      (!def.qLabel||typeof def.qLabel==="string"&&def.qLabel.trim()[0]!=="="&&def.qLabel.indexOf("$(")<0));
  }
  // Only editor-owned fields may change. Preserve engine metadata and library references.
  var studioFields={mkpName33:"px33",mkpDim33:"px33",mkpCaption33:["","above","below","hidden"],mkpGroup31:80,mkpBarColor29:7,mkpVisual:"visual",
    mkpNearPct:"pct",mkpBandMode:["off","higher","lower"],mkpBandLow:64,mkpBandHigh:64,
    mkpBandBad:45,mkpBandMid:45,mkpBandGood:45,mkpTipTrend:"boolean",
    mkpCatalogIcon:"icon",mkpMeasureCss:"css",mkbTooltip:1000,mkpDetailsSheet:"sheet",
    mkpGoalMode:["inherit","off","badge","bullet","full","ring"],mkpGoalSource:["fixed","expression"],
    mkpGoalDirection:["higher","lower"],mkpFixedGoal:64,mkpGoalLabel:160,mkpFixedFormat:["plain","progress","rate","percent"],
    mkpCompareMode:["inherit","on","off","beside"],mkpRelativeDelta:"boolean",mkbSparkline:"boolean",
    mkpBenchLabel:160,mkpDetailLabel1:160,mkpDetailLabel2:160
  };
  function studioValid(k,v){
    var rule=studioFields[k];
    if(rule==="px33")return v===""||typeof v==="string"&&/^[1-9]\d?$/.test(v)&&+v>=8&&+v<=72;
    if(rule==="pct")return typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=100;
    if(rule==="boolean")return typeof v==="boolean";
    if(typeof v!=="string")return false;
    if(k==="mkpBarColor29")return v===""||/^#[0-9a-f]{6}$/i.test(v);
    if(rule==="visual")return v===""||!!visual28(v);
    if(rule==="icon")return cleanIcon(v)!==null;
    if(rule==="css")return !parseStudio(v).problems.length;
    if(rule==="sheet")return v===""||!!safeSheetId(v);
    return Array.isArray(rule)?rule.indexOf(v)>=0:typeof rule==="number"&&v.length<=rule;
  }
  function studioAttr(entry,i){
    var a=entry&&entry.qAttributeExpressions;
    return a&&a[i]&&a[i].qExpression||"";
  }
  function putAttr(entry,i,value,library){
    var attrs=(entry.qAttributeExpressions||[]).slice();
    while(attrs.length<=i)attrs.push({qExpression:""});
    attrs[i]=Object.assign({},attrs[i],{qExpression:value});
    if(library&&validId33(library))attrs[i].qLibraryId=library;
    else if(attrs[i].qLibraryId)delete attrs[i].qLibraryId;
    entry.qAttributeExpressions=attrs;
  }
  function verifyStudio(entry,prior){
    var def=entry.qDef||{},base=prior&&prior.qDef||{},out=prior&&JSON.parse(JSON.stringify(prior));
    Object.keys(studioFields).forEach(function(k){
      if(def[k]===base[k])return;
      if(!studioValid(k,def[k]))throw Error("Invalid setting "+k);
      if(out){if(!out.qDef)out.qDef={};out.qDef[k]=def[k];}
    });
    var a=entry.qAttributeExpressions||[],b=prior&&prior.qAttributeExpressions||[];
    if(!Array.isArray(a)||a.length>Math.max(11,b.length))throw Error("Attributes");
    for(var i=0;i<11;i++){
      if(JSON.stringify(a[i])===JSON.stringify(b[i]))continue;
      if(!a[i]||typeof a[i].qExpression!=="string"||a[i].qExpression.length>24000)throw Error("Attribute");
      if(out)putAttr(out,i,a[i].qExpression,attrLink33(entry,i));
    }
    if(out&&!sameStudioObject(out,entry))throw Error("Unsupported field");
  }
  function sameStudioObject(a,b){
    if(a===b)return true;
    if(!a||!b||typeof a!=="object"||typeof b!=="object"||Array.isArray(a)!==Array.isArray(b))return false;
    var keys=Object.keys(a);
    return keys.length===Object.keys(b).length&&keys.every(function(k){
      return Object.prototype.hasOwnProperty.call(b,k)&&sameStudioObject(a[k],b[k]);
    });
  }
  function batchPatches(cube,prev,rows,allowSame){
    var old=cube.qMeasures,d=cube.qDimensions.length,n=d+old.length;
    if(!Array.isArray(rows)||rows.length<old.length||rows.length>MAX_MEASURES||
       (cube.qMode&&cube.qMode!=="S")||cube.qMode!==prev.qMode)throw Error("Structure");
    var sort=cube.qInterColumnSortOrder,columns=cube.qColumnOrder;
    if(JSON.stringify(sort)!==JSON.stringify(prev.qInterColumnSortOrder)||
       JSON.stringify(columns)!==JSON.stringify(prev.qColumnOrder))throw Error("Order changed");
    var remap=new Map(),extras=[],seen=new Set(cube.qDimensions.map(clientId).filter(Boolean));
    var next=rows.map(function(row,pos){
      var entry=row.def,oldIndex=row.origin,def=entry&&entry.qDef||{},id=clientId(entry);
      if(!entry||id&&seen.has(id))throw Error("Identity");
      if(id)seen.add(id);
      if(oldIndex===null){
        if(!id||!portableMeasure(entry,true))throw Error("Invalid addition");
        verifyStudio(entry,null);extras.push(d+pos);
        return entry;
      }
      if(!Number.isInteger(oldIndex)||!old[oldIndex]||remap.has(oldIndex))throw Error("Invalid position");
      remap.set(oldIndex,pos);
      var original=old[oldIndex],result=JSON.parse(JSON.stringify(original));
      if(!result.qLibraryId&&result.qDef&&result.qDef.qDef!==def.qDef){
        if(typeof def.qDef!=="string"||!def.qDef.trim()||def.qDef.length>24000)throw Error("Formula");
        result.qDef.qDef=def.qDef;
      }
      if(editableCaption(original)&&result.qDef.qLabel!==def.qLabel){
        if(typeof def.qLabel!=="string"||def.qLabel.length>500||def.qLabel!==""&&!def.qLabel.trim()||!editableCaption(entry))throw Error("Caption");
        result.qDef.qLabel=def.qLabel;
      }
      verifyStudio(entry,result);
      return entry;
    });
    if(remap.size!==old.length)throw Error("Missing");
    if(sameStudioObject(old,next)){if(allowSame)return [];throw Error("No change");}
    var root="/qHyperCubeDef/",changes=[patch(root+"qMeasures",next)];
    if(!extras.length&&old.every(function(_,i){return remap.get(i)===i;}))return changes;
    if(columns!=null&&(!Array.isArray(columns)||columns.length&&
       (columns.length!==n||columns.some(function(c,i){return c!==i;}))))throw Error("Custom order");
    if(sort!=null&&(!Array.isArray(sort)||new Set(sort).size!==sort.length||
       sort.some(function(c){return !Number.isInteger(c)||c<0||c>=n;})))throw Error("Sort");
    var base=sort&&sort.length?sort:Array.from({length:n},function(_,i){return i;});
    var revised=base.map(function(k){return k<d?k:d+remap.get(k-d);}).concat(extras);
    if(JSON.stringify(revised)!==JSON.stringify(sort))
      changes.push(patch(root+"qInterColumnSortOrder",revised,sort===undefined?"add":"replace"));
    if(columns&&columns.length&&extras.length)
      changes.push(patch(root+"qColumnOrder",Array.from({length:n+extras.length},function(_,i){return i;})));
    return changes;
  }
  // v2.7. A single-use generic object lives only for the first layout.
  function quickRead(app,def,ready,timeoutMs){
    return new Promise(function(resolve,reject){
      var fieldMode=!!def.qFieldListDef&&app&&typeof app.getList==="function";
      if(!app||!fieldMode&&typeof app.createGenericObject!=="function"||typeof app.destroySessionObject!=="function"){reject(Error("offline"));return;}
      var id="",closed=false,done=false;
      function release(){
        if(!closed&&id){closed=true;try{Promise.resolve(app.destroySessionObject(id)).catch(function(){});}catch(e){}}
      }
      var timer=setTimeout(fail,timeoutMs||9000);
      function fail(){if(!done){done=true;clearTimeout(timer);release();reject(Error("unavailable"));}}
      function accept(raw){
        var x=raw&&(raw.layout||raw);
        if(!x)return;
        id=id||(x.qInfo&&x.qInfo.qId)||raw.id;
        if(done){release();return;}
        if(ready(x)){done=true;clearTimeout(timer);release();resolve(x);}
      }
      try{Promise.resolve(fieldMode?app.getList("FieldList",accept):app.createGenericObject(def,accept)).then(accept,fail);}catch(e){fail();}
    });
  }
  function quickField(s){
    return typeof s==="string"&&s.trim()&&s.length<=500&&!/[\x00-\x1f\[\]]|\$\(/.test(s)?"["+s+"]":"";
  }
  function quickExpression(op,field){
    var name=quickField(field);
    if(!name||!["Count","Distinct","Avg","Sum","Min","Max"].includes(op))return "";
    return op==="Distinct"?"Count(DISTINCT "+name+")":op+"("+name+")";
  }
  function quickAxis(cube,plan,patches){
    var extra=plan.extra32||{},legacy=extra.legacyDim&&portableLegacyDimension(extra.legacyDim);
    if(extra.legacyDim&&(!legacy||plan.axis||cube.qDimensions.length))throw Error("Dimension conflict");
    if(extra.dimension){
      if(cube.qDimensions.length!==1||!safeDimension(extra.dimension))throw Error("Invalid dimension");
      var replacement=extra.dimension;
      if(!clientId(replacement)||plan.rows.some(r=>clientId(r.def)===clientId(replacement)))
        replacement=cloneDef(replacement,plan.rows.map(r=>r.def),0,cube);
      patches.push(patch("/qHyperCubeDef/qDimensions",[replacement]));
    }
    if(extra.context33!==undefined){
      if(typeof extra.context33!=="string"||extra.context33.length>24000)throw Error("Invalid filter");
      patches.push(patch("/qHyperCubeDef/qContextSetExpression",extra.context33,cube.qContextSetExpression===undefined?"add":"replace"));
    }
    var axis=legacy?{mode:"tiles"}:plan.axis;
    if(!axis)return;
    if(!["trend","tiles"].includes(axis.mode)||cube.qDimensions.length>1)throw Error("Axis");
    if(cube.qDimensions.length){if(axis.field)throw Error("Existing dimension");return;}
    if(!legacy&&!quickField(axis.field))throw Error("Dimension");
    var n=plan.rows.length,root="/qHyperCubeDef/",old=cube.qMeasures.length;
    function write(k,value){
      var p=patches.find(function(x){return x.qPath===root+k;});
      if(p)p.qValue=JSON.stringify(value);
      else patches.push(patch(root+k,value,cube[k]===undefined?"add":"replace"));
    }
    var cols=cube.qColumnOrder;
    if(cols&&cols.length&&(cols.length!==old||cols.some(function(c,i){return c!==i;})))throw Error("Custom order");
    var sortPatch=patches.find(function(x){return x.qPath===root+"qInterColumnSortOrder";});
    var sort=sortPatch?JSON.parse(sortPatch.qValue):cube.qInterColumnSortOrder||[];
    if(sort.some(function(x){return !Number.isInteger(x)||x<0||x>=n;})||new Set(sort).size!==sort.length)throw Error("Sort");
    var order=Array.from({length:n+1},function(_,i){return i;});
    write("qDimensions",[cloneDef(legacy||{qDef:{qFieldDefs:[axis.field],qGrouping:"N"}},plan.rows.map(function(r){return r.def;}),0,cube)]);
    write("qInterColumnSortOrder",[0].concat(sort.map(function(i){return i+1;}),order.slice(1).filter(function(i){return !sort.includes(i-1);})));
    if(cols&&cols.length)write("qColumnOrder",order);
  }
  function attachDraft(dialog,self,expected,names,heb,change,current,options,tiles,engineDims32,cells33,single335){
    var work=dialog.querySelector(".mkb-work");
    if(!work)return;
    var home=dialog.querySelector(".mkb-home"), body=dialog.querySelector(".mkb-modal-body");
    var cube=expected.qHyperCubeDef, app;
    try{app=qlik.currApp(self);}catch(e){}
    var scope=app&&(app.id||app.model&&app.model.id||app), serial=0,drag=null,active=false,busy=false,done=false;
    var original=cube.qMeasures.map(function(def,i){return {origin:i,key:++serial,def:def,name:names[i].qFallbackTitle||"#"+(i+1)};});
    var rows=original,undo=[],redo=[],selected=new Set(),revision=0,review=-1,group=null;
    function w(en,he){return heb?he:en;}
    function get(k){return work.querySelector("[data-w-"+k+"]");}
    var heading=dialog.querySelector(".mkb-modal-title"),hint=dialog.querySelector(".mkb-modal-hint");
    var homeTitle=heading.textContent,homeHint=hint.textContent,expanded=new Set(),searchOpen=false;
    function resetPanels(){
      expanded.clear();searchOpen=false;
      var local=original.find(function(r){return !r.def.qLibraryId;});
      if(local)expanded.add(local.key);
    }
    resetPanels();
    function glyph(k){
      return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(LUCIDE[k]||LUCIDE["sliders-horizontal"])[0]+'</svg>';
    }
    function btn(k,title,primary,icon,compact){
      return '<button type="button" data-w-'+k+' class="mkb-edit'+(primary?' mkb-primary':'')+'" aria-label="'+esc(title)+'" title="'+esc(title)+'">'+(icon?glyph(icon):'')+(compact?'':'<span>'+esc(title)+'</span>')+'</button>';
    }
    function titleOf(r,i){
      if(r.def.qLibraryId)return r.name===r.def.qLibraryId?w("Master measure ","מדד מאסטר ")+(i+1):r.name;
      var def=r.def.qDef||{};
      if(editableCaption(r.def)&&(!def.qLabel||def.qLabel===def.qDef)){
        if(!expanded.has(r.key)&&formula(r))return formula(r);
        return w("Automatic name","שם אוטומטי");
      }
      return r.name||w("Measure ","מדד ")+(i+1);
    }
    var activeKey=(original.find(function(r){return !r.def.qLibraryId;})||original[0]||{}).key;
    var tab="measures",advanced=false,menuKey=null,menuButton,iconPage=0,iconQuery="",paintCopy=null;
    var libraryStates=new WeakMap(),rawBook=(expected.props||{}).mkpDesignLibrary;
    var bookOK=rawBook===undefined||isDesignBook(rawBook),baseBook=bookOK&&rawBook||[];
    var designPage="look",showAll=false,screenWidth=0,completion=null,choice=0,ioSeq=0,imported=null;
    function book(){return libraryStates.get(rows)||baseBook;}
    function bookDirty(){return !sameStudioObject(book(),baseBook);}
    function changeBook(items){
      if(!allowed()||!bookOK||!isDesignBook(items))return false;
      var next=rows.slice();libraryStates.set(next,items);commit(next);
      return true;
    }
    function reviewBook(){
      if(!bookDirty())return "";
      var removed=baseBook.filter(function(x){return !book().some(function(y){return sameStudioObject(x,y);});});
      var added=book().filter(function(x){return !baseBook.some(function(y){return sameStudioObject(x,y);});});
      return '<div><strong>'+w("Saved designs · this object","עיצובים שמורים · אובייקט זה")+'</strong>'+
        removed.map(function(x){return '<del><bdi>'+esc(x.name)+'</bdi></del>';}).join("")+
        added.map(function(x){return '<code>+ <bdi>'+esc(x.name)+'</bdi></code>';}).join("")+'</div>';
    }
    function makeDesign(name){
      var def=rows[pos()].def.qDef||{};
      var saved={name:name.trim(),css:def.mkpMeasureCss||"",icon:cleanIcon(def.mkpCatalogIcon)||cleanIcon(def.mkbIcon)||"",spark:def.mkbSparkline!==false};
      if(def.mkpVisual)saved.visual=def.mkpVisual;
      return saved;
    }
    function applyDesign(x){
      if(!isDesign(x)||!allowed())return;
      writeFields({mkpVisual:x.visual||"",mkpMeasureCss:x.css,mkpCatalogIcon:x.icon,mkbSparkline:x.spark});
      designPage="look";renderFields();get("scroll").scrollTop=0;
      say(w("Design applied to this measure in the draft.","העיצוב הוחל בטיוטה על המדד הנוכחי."));
    }
    function addDesign(x){
      if(!bookOK){say(w("Library cannot be edited. Refresh the object.","הספרייה אינה זמינה לעריכה. רעננו את האובייקט."));return;}
      if(!isDesign(x)){say(w("Enter a valid name and check the CSS.","הזינו שם תקין ובדקו את העיצוב."));return;}
      if(book().length>=DESIGN_MAX){say(w("Limit of 24 saved designs.","עד 24 עיצובים שמורים."));return;}
      if(book().some(function(y){return y.name.toLowerCase()===x.name.toLowerCase();})){
        say(w("This name is taken. Use a different name.","השם כבר קיים. בחרו שם אחר."));return;
      }
      if(changeBook(book().concat([x]))){imported=null;renderFields();say(w("Added to the draft. Save to keep it.","נוסף לטיוטה. שמרו כדי להוסיף לספרייה."));}
    }
    function downloadDesign(x){
      if(!isDesign(x)){say(w("Check the name and CSS before exporting.","בדקו את השם ואת העיצוב לפני הייצוא."));return;}
      var json=JSON.stringify({schema:DESIGN_SCHEMA,design:x},null,2);
      var a=document.createElement("a");
      a.download="QKPI_Studio_"+x.name.replace(/[^a-zA-Z0-9א-ת_-]/g,"_")+".json";
      a.href="data:application/json;charset=utf-8,"+encodeURIComponent(json);
      a.click();
    }
    function readDesignFile(file){
      var id=++ioSeq,revisionAtRead=revision,key=activeKey;
      function currentFile(){return id===ioSeq&&allowed()&&tab==="style"&&designPage==="book"&&activeKey===key&&revision===revisionAtRead;}
      function error(){if(currentFile())say(w("Invalid design file. Use one exported JSON design up to 16 KB.","קובץ לא תקין. בחרו עיצוב JSON שיוצא מהכלי עד 16 KB."));}
      if(!file)return;
      if(imported){imported=null;renderFields();id=++ioSeq;}
      if(file.size>16384||typeof FileReader==="undefined"){error();return;}
      var reader=new FileReader();
      reader.onload=function(){
        if(!currentFile())return;
        try{imported=decodeDesign(String(reader.result));}catch(e){error();return;}
        renderFields();say(w("Review the imported design before adding it.","בדקו את העיצוב המיובא לפני ההוספה."));
      };
      reader.onerror=error;reader.readAsText(file,"UTF-8");
    }
    function sizeMenu(){
      return '<div data-w-sizes class="mkd-sizes" aria-label="'+w("Preview width","רוחב התצוגה")+'">'+[0,160,240,360].map(function(n){
        return '<button type="button" data-width="'+n+'" title="'+(n?n+" px":w("Fit","התאמה"))+'">'+(n||w("Fit","אוטומטי"))+'</button>';
      }).join("")+'</div>';
    }
    function updateWidth(){
      var isStyle=tab==="style",size=isStyle?screenWidth:0;
      get("sizes").hidden=!isStyle;
      get("card").style.width=size?size+"px":"100%";
      work.setAttribute("data-wide",size===360?"1":"0");
      work.querySelectorAll("[data-width]").forEach(function(b){b.setAttribute("aria-pressed",String(+b.dataset.width===size));});
    }
    var selected28=1,drag28=-1,screens28=false;
    function drawScreens28(){
      if(!screens28||tab!=="style"||designPage!=="layout")return;
      var holder=get("fields").querySelector("[data-v28-list]"),card=get("card");
      if(!holder||!card||!card._markup)return;
      if(holder._markup!==card._markup){
        holder.innerHTML=[[160,104,w("Phone","טלפון")],[240,126,w("Tablet","טאבלט")],[360,154,w("Desktop","מחשב")]].map(function(d){
          return '<div class="v28-screen"><strong>'+d[2]+' · <bdi dir="ltr">'+d[0]+' × '+d[1]+' px</bdi></strong><div class="v28-scroll"><div style="width:'+d[0]+'px;height:'+d[1]+'px">'+card._markup+'</div></div></div>';
        }).join("");
        holder._markup=card._markup;
      }
      fit28(holder);
    }
    var words28=[cube.qDimensions.length===1&&options.dimMode!=="trend"&&options.layoutMode!=="grouped"?w("Dimension value","ערך הממד"):w("Card title","כותרת הכרטיס"),w("Value","ערך ראשי"),w("Second value","ערך שני"),w("Icon","סמל")];
    function draft28(){return visual28(readField(rows[pos()],"mkpVisual"))||{pos:MAPS28[0].slice()};}
    function panel28(r){
      var v=draft28(),key=PARTS28[selected28],z=v[key]||{},on=!!visual28(readField(r,"mkpVisual"));
      var names=[w("Balanced","מאוזן"),w("Stacked","אנכי"),w("Left","שמאל"),w("Right","ימין"),w("Title below","כותרת למטה")];
      function button(k,n,label,on){
        return '<button type="button" data-v28-'+k+'="'+n+'" aria-pressed="'+!!on+'">'+label+'</button>';
      }
      function picker(k,label,c){
        return '<label class="v28-ink"><input type="color" data-v28="'+k+'" value="'+c+'"><span>'+label+'</span></label>';
      }
      function range(k,label,n,a,b,suffix){
        return '<label class="v28-slider"><span>'+label+'</span><output dir="ltr" data-read28="'+k+'">'+n+suffix+'</output><input type="range" min="'+a+'" max="'+b+'" value="'+n+'" data-unit="'+suffix+'" data-v28="'+k+'"></label>';
      }
      function choices(k,label,items,active){
        return '<label class="v28-choice">'+label+'<select data-v28="'+k+'">'+items.map(function(a){return '<option value="'+a[0]+'"'+(a[0]===active?' selected':'')+'>'+a[1]+'</option>';}).join("")+'</select></label>';
      }
      var source=z.source||"off",fill=v.paint||"inherit";
      var parts=words28.map(function(x,i){return button("part",i,x,selected28===i);}).join("");
      var positions=[w("Top","למעלה"),w("Middle","באמצע"),w("Bottom","למטה")],sides=[w("left","שמאל"),w("center","מרכז"),w("right","ימין")];
      var cells=Array.from({length:9},function(_,n){
        var i=v.pos.indexOf(n),where=positions[Math.floor(n/3)]+" · "+sides[n%3];
        return '<button type="button" data-zone28="'+n+'" aria-label="'+where+' · '+(i<0?w("Empty","ריק"):words28[i])+'" draggable="'+(i>=0)+'" aria-pressed="'+(i===selected28)+'" data-occupied="'+(i>=0)+'" title="'+where+'">'+(i<0?"+":'<span dir="auto">'+words28[i]+'</span>')+'</button>';
      }).join("");
      var info=selected28===2?w("Edit the expression and position in Second value.","את הביטוי והמיקום מגדירים בלשונית ערך שני."):selected28===3?w("Choose an icon in Icons. Moving its slot does not create an icon.","בחרו סמל בלשונית סמלים. שינוי המיקום אינו מוסיף סמל."):"";
      var label=words28[selected28];
      var count=chosen().filter(function(x){return x!==r;}).length;
      var code=parseStudio(readField(r,"mkpMeasureCss")).rules;
      var size=[safeNum(options.labelSize,8,60,14),parseInt(code["font-size"],10)||safeNum(options.valueSize,10,100,32),15,safeNum(options.iconSize,8,100,24)][selected28];
      return '<section class="v28"><div class="v28-top"><h3>'+w("Card layout","פריסת הכרטיס")+'</h3>'+
        '<button data-v28-cmd="reset" type="button" class="mkb-edit">'+w("Object layout","פריסת האובייקט")+'</button></div>'+
        (on?"":'<p data-v28-inactive>'+w("Choose a layout or change a setting to enable the grid. Object layout clears this customization.","בחירת פריסה או שינוי הגדרה יפעילו את הרשת. חזרה לפריסת האובייקט תנקה את ההתאמה.")+'</p>')+
        '<div class="v28-tabs">'+names.map(function(x,i){return button("preset",i,x,on&&v.pos.join()===MAPS28[i].join());}).join("")+'</div>'+
        '<p>'+w("Drag an item or choose it below, then click a slot. Occupied slots swap.","גררו רכיב או בחרו בו ולחצו על תא. רכיבים בתאים תפוסים יחליפו מקום.")+'</p>'+
        '<div class="v28-tabs v28-parts">'+parts+'</div><div class="v28-zones" dir="ltr">'+cells+'</div>'+
        '<div class="v28-box"><div class="v28-top"><h3>'+label+'</h3><button type="button" class="mkb-edit" data-v28-cmd="part">'+w("Reset style","איפוס סגנון")+'</button></div>'+
        (info?'<p>'+info+'</p>':"")+
        '<div class="v28-row">'+range("size",w("Size","גודל"),z.size||size,8,100," px")+
        picker("color",w("Color","צבע"),z.color||["#35506d","#144486","#00796b","#144486"][selected28])+
        (selected28===3?"":choices("weight",w("Weight","משקל"),[[0,w("Default","ברירת מחדל")],[400,"400"],[500,"500"],[600,"600"],[700,"700"],[800,"800"],[900,"900"]],z.weight||0))+'</div>'+
        choices("source",w("Color based on","צבע לפי"),[["off",w("Fixed or inherited","קבוע או בירושה")],["value",w("Main number","ערך ראשי")],["second",w("Second number","ערך שני")]],source)+
        (source==="off"?"":'<div class="v28-row"><label>'+w("Threshold","סף")+'<input dir="ltr" type="text" inputmode="decimal" data-v28="limit" value="'+(z.limit||0)+'"></label>'+picker("low",w("Below","מתחת"),z.low||"#b42342")+picker("high",w("At or above","בסף ומעלה"),z.high||"#08765d")+'</div><p>'+w("Use the raw number. For 80% enter 0.8. Missing values keep the standard color.","הזינו ערך גולמי. ל־80% הזינו 0.8. ללא ערך יישמר הצבע הרגיל.")+'</p>')+'</div>'+
        '<div class="v28-box"><h3>'+w("Card background & spacing","רקע ומרווחים")+'</h3><div class="v28-row">'+
        choices("paint",w("Fill","מילוי"),[["inherit",w("Existing","קיים")],["solid",w("Solid","אחיד")],["linear",w("Gradient","מעבר צבעים")]],fill)+
        choices("gravity",w("Vertical position","מיקום אנכי"),[["start",positions[0]],["center",positions[1]],["end",positions[2]]],v.gravity||"center")+'</div>'+
        (fill==="inherit"?"":'<div class="v28-row">'+picker("from",w("Start","התחלה"),v.from||"#eef6ff")+(fill==="linear"?picker("to",w("End","סיום"),v.to||"#d7f2ea")+range("angle",w("Angle","זווית"),v.angle===undefined?135:v.angle,0,360,"°"):"")+'</div>'+range("opacity",w("Background opacity","אטימות הרקע"),v.opacity===undefined?100:v.opacity,0,100,"%"))+
        range("gap",w("Spacing","מרווח"),v.gap===undefined?4:v.gap,0,18," px")+
        '<label><input type="checkbox" data-v28="fit"'+(v.fit!==false?' checked':'')+'> '+w("Fit text and icons to available space","התאמת הטקסט והסמלים לשטח הפנוי")+'</label></div>'+
        '<div class="v28-box"><div class="v28-top"><h3>'+w("Compare card sizes","השוואת גדלים")+'</h3><button type="button" class="mkb-edit" data-v28-cmd="screens" aria-expanded="'+screens28+'">'+(screens28?w("Close","סגירה"):w("Phone · Tablet · Desktop","טלפון · טאבלט · מחשב"))+'</button></div>'+
        (screens28?'<p>'+w("Sample card sizes in pixels. The sheet determines final dimensions.","מידות לדוגמה בפיקסלים. הגודל בפועל נקבע בגיליון.")+'</p><div data-v28-list></div>':"")+'</div>'+
        '<div class="v28-box"><h3>'+w("Copy design only","העתקת עיצוב בלבד")+'</h3><p>'+w("Select destination measures in Measures. Expressions, labels and targets stay unchanged.","סמנו מדדי יעד בלשונית מדדים. הביטויים, התוויות והיעדים יישמרו.")+'</p>'+
        '<button type="button" class="mkb-edit mkb-primary" data-v28-cmd="apply"'+(count?"":" disabled")+'>'+w("Apply to selected","החלה על הנבחרים")+' · '+count+'</button></div></section>';
    }
    function mount28(fields){
      function current28(){return allowed()&&tab==="style"&&designPage==="layout"&&rows[pos()];}
      function redraw(sel){
        var scroll=get("scroll"),top=scroll.scrollTop;renderFields();scroll.scrollTop=top;
        var b=sel&&fields.querySelector(sel);if(b)b.focus({preventScroll:true});
      }
      function put(v,k){
        var text=v?JSON.stringify(v):"";
        if(text&&!visual28(text))return false;
        writeFields({mkpVisual:text},k);return true;
      }
      function move(i,n){
        if(i<0||i>3||n<0||n>8)return;
        var v=draft28();move28(v,i,n);selected28=i;put(v);redraw('[data-zone28="'+n+'"]');
      }
      function zone(e){var node=e.target.closest&&e.target.closest("[data-zone28]");return node&&fields.contains(node)?node:null;}
      fields.addEventListener("dragstart",function(e){
        var b=zone(e);if(!current28()||!b)return;
        drag28=draft28().pos.indexOf(+b.dataset.zone28);
        if(drag28<0){e.preventDefault();return;}
        if(e.dataTransfer){e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",words28[drag28]);}
        e.stopPropagation();
      });
      fields.addEventListener("dragover",function(e){
        var b=zone(e);if(!b||drag28<0||!current28())return;
        e.preventDefault();e.stopPropagation();b.setAttribute("data-hot","1");
      });
      fields.addEventListener("dragleave",function(e){var b=zone(e);if(b)b.removeAttribute("data-hot");});
      fields.addEventListener("dragend",function(){drag28=-1;fields.querySelectorAll("[data-hot]").forEach(function(x){x.removeAttribute("data-hot");});});
      fields.addEventListener("drop",function(e){
        var b=zone(e);if(!b||drag28<0||!current28())return;
        e.preventDefault();e.stopPropagation();var i=drag28;drag28=-1;move(i,+b.dataset.zone28);
      });
      fields.addEventListener("click",function(e){
        var r=current28(),b=e.target.closest("button");if(!r||!b)return;
        var ds=b.dataset,cmd=ds.v28Cmd;
        if(ds.v28Part!==undefined){selected28=+ds.v28Part;redraw('[data-v28-part="'+selected28+'"]');}
        else if(ds.zone28!==undefined)move(selected28,+ds.zone28);
        else if(ds.v28Preset!==undefined){var v=draft28();v.pos=MAPS28[+ds.v28Preset].slice();put(v);redraw();}
        else if(cmd==="reset"){put(null);redraw();}
        else if(cmd==="part"){var a=draft28();delete a[PARTS28[selected28]];put(a);redraw();}
        else if(cmd==="screens"){screens28=!screens28;redraw('[data-v28-cmd="screens"]');drawScreens28();}
        else if(cmd==="apply"){
          copyStyle30();
        }
      });
      function change(e){
        var x=e.target,k=x.dataset.v28;
        if(!k||!current28())return;
        var kind=x.tagName==="SELECT"||x.type==="checkbox";
        if(kind&&e.type!=="change")return;
        var v=draft28(),part=PARTS28[selected28],per=["size","weight","source","color","low","high","limit"].includes(k);
        var obj=per?(v[part]||(v[part]={})):v;
        var val=x.type==="checkbox"?x.checked:x.type==="range"||k==="weight"?+x.value:k==="limit"?fixedGoal(x.value):x.value;
        if(k==="limit"&&(!Number.isFinite(val)||Math.abs(val)>1e15)){
          x.setAttribute("aria-invalid","true");say(w("Enter a number. The previous threshold is retained.","הזינו מספר. הסף הקודם נשמר."));
          if(e.type==="change"){x.value=obj.limit||0;x.removeAttribute("aria-invalid");}return;
        }
        x.removeAttribute("aria-invalid");
        if(k==="weight"&&!val)delete obj[k];else obj[k]=val;
        if(!put(v,kind?null:"mv-"+part+"-"+k))return;
        var hint=fields.querySelector("[data-v28-inactive]");if(hint)hint.hidden=true;
        var out=fields.querySelector('[data-read28="'+k+'"]');if(out)out.textContent=val+x.dataset.unit;
        if(k==="source"||k==="paint")redraw('[data-v28="'+k+'"]');
      }
      fields.addEventListener("input",change);fields.addEventListener("change",change);
    }
    function designTabs(){
      if(designPage==="code"&&!advanced)designPage="look";
      return '<div class="mkd-nav">'+[["look",w("Appearance","מראה")],["layout",w("Layout & text","פריסה וטקסט")],["book",w("My designs","העיצובים שלי")+" · "+book().length],["code","CSS"]].map(function(t){
        return '<button type="button" data-designpage="'+t[0]+'" aria-pressed="'+(t[0]===designPage)+'">'+t[1]+'</button>';
      }).join("")+'</div>';
    }
    function templateGrid(r){
      var raw=controlledCss(readField(r,"mkpMeasureCss"));
      return '<div class="mkx-group mkd-gallery"><div class="mkx-line"><h3>'+w("Ready-made designs","עיצובים מוכנים")+'</h3>'+
        btn("moredesign",showAll?w("Show fewer","הצג פחות"):w("All 12","כל 12 העיצובים"))+'</div><div class="mkd-grid">'+
        DESIGN_PALETTE.slice(0,showAll?12:4).map(function(item,i){
          var label=heb?item[1]:item[0];
          return '<button type="button" data-preset="'+i+'" aria-pressed="'+(raw===controlledCss(templateCss(item)))+'" title="'+label+'">'+
            '<span class="mkd-mini" style="background:'+item[2]+';color:'+item[3]+';border-color:'+item[5]+';border-radius:'+Math.round(item[6]*0.65)+'px">'+
            '<bdi dir="ltr">12,480</bdi><i></i></span><span>'+label+'</span></button>';
        }).join("")+'</div></div>';
    }
    function swatch(x){
      var css=parseStudio(x.css).rules;
      return '<span class="mkd-chip" style="background:'+(css["background-color"]||"#f3f7ff")+';color:'+(css.color||"#1a3958")+';border-color:'+(css["border-color"]||"#c6d5e9")+'">Aa</span>';
    }
    function updatePreset(){
      if(tab!=="style"||designPage!=="look")return;
      var current=parseStudio(readField(rows[pos()],"mkpMeasureCss"));
      var raw=current.problems.length?"":rulesText(current.rules);
      get("fields").querySelectorAll("[data-preset]").forEach(function(b){
        b.setAttribute("aria-pressed",String(raw===controlledCss(templateCss(DESIGN_PALETTE[+b.dataset.preset]))));
      });
    }
    function libraryPanel(){
      var intro=w("Saved with this object. Exports include static design, icon and trend setting only.","העיצובים נשמרים באובייקט הזה. הייצוא כולל עיצוב קבוע, סמל והגדרת קו מגמה בלבד.");
      return '<div class="mkx-group"><h3>'+w("Save this card’s design","שמירת עיצוב הכרטיס")+'</h3><p>'+intro+'</p>'+
        '<label class="mkx-field">'+w("Design name","שם העיצוב")+'<input type="text" dir="auto" data-w-designname maxlength="56" placeholder="'+w("Example · Quarterly KPIs","לדוגמה · מדדים רבעוניים")+'"></label>'+
        '<div class="mkd-actions">'+btn("savedesign",w("Add to library","הוספה לספרייה"),true)+btn("exportdesign",w("Export JSON","ייצוא JSON"))+
        btn("importdesign",w("Import JSON","ייבוא JSON"))+'<input hidden type="file" data-w-designfile accept=".json,application/json"></div>'+
        (imported?'<div class="mkd-import">'+swatch(imported)+'<label class="mkx-field">'+w("Imported design","עיצוב מיובא")+'<input data-w-importname maxlength="56" dir="auto" value="'+esc(imported.name)+'"></label>'+
          btn("acceptdesign",w("Add","הוסף"),true)+btn("cancelimport",w("Cancel","ביטול"))+'</div>':"")+'</div>'+
        '<div class="mkx-group"><h3>'+w("Object library","ספריית האובייקט")+' · '+book().length+' / '+DESIGN_MAX+'</h3>'+
        (!bookOK?'<p role="alert">'+w("Unrecognized library. Existing data will be preserved.","הספרייה אינה מזוהה. הנתונים הקיימים יישמרו.")+'</p>':
        !book().length?'<p>'+w("Add your first design above or import a JSON file.","הוסיפו עיצוב ראשון או ייבאו קובץ JSON.")+'</p>':
        book().map(function(x,i){return '<div class="mkd-item">'+swatch(x)+'<bdi>'+esc(x.name)+'</bdi><div class="mkd-actions">'+
          [["use",w("Apply","החל")],["out",w("Export","ייצוא")],["delete",w("Remove","הסר")]].map(function(t){
            return '<button type="button" class="mkb-edit" data-book="'+t[0]+'" data-number="'+i+'">'+t[1]+'</button>';
          }).join("")+'</div></div>';}).join(""))+'</div>';
    }
    function codePanel(){
      return '<div class="mkx-group"><div class="mkx-line"><h3>'+w("Card CSS","עיצוב הכרטיס ב־CSS")+'</h3>'+btn("formatcss",w("Format","סידור קוד"))+'</div>'+
      '<p>'+w("Type a declaration or press Ctrl + Space. Use arrows and Enter to complete.","הקלידו מאפיין או לחצו על Ctrl + Space. בחרו באמצעות החצים ואשרו עם Enter.")+'</p>'+
      '<div class="mkd-code" dir="ltr"><pre data-w-syntax aria-hidden="true"></pre>'+
      '<textarea dir="ltr" data-setting="mkpMeasureCss" maxlength="1500" rows="7" wrap="off" spellcheck="false" autocomplete="off" aria-label="CSS" placeholder="color: #00675c;"></textarea></div>'+
      '<div class="mkd-hints" dir="ltr" data-w-complete hidden></div><div class="mkd-lint" role="status" data-w-lint></div></div>';
    }
    function cssBox(){return get("fields").querySelector('[data-setting="mkpMeasureCss"]');}
    function markCode(){
      var box=cssBox();if(!box)return;
      var raw=box.value,errors=[],line=1,seen=new Set(),repeated=[];
      var html=raw.split(";").map(function(bit){
        var at=bit.indexOf(":"),name=(at<0?bit:bit.slice(0,at)).trim().toLowerCase();
        var bad=!!parseStudio(bit).problems.length,loc=line+(bit.match(/^\s*/)[0].match(/\n/g)||[]).length;
        if(bad)errors.push(loc+" · "+(name.slice(0,40)||"?"));
        else if(name&&seen.has(name))repeated.push(name);
        seen.add(name);line+=(bit.match(/\n/g)||[]).length;
        if(bad)return '<span class="mkd-bad">'+esc(bit)+'</span>';
        return at<0?esc(bit):'<span class="mkd-key">'+esc(bit.slice(0,at))+'</span>:<span class="mkd-val">'+esc(bit.slice(at+1))+'</span>';
      }).join(";");
      var pre=get("syntax");pre.innerHTML=html+"\n";pre.scrollTop=box.scrollTop;pre.scrollLeft=box.scrollLeft;
      box.setAttribute("aria-invalid",String(errors.length>0));
      get("lint").textContent=errors.length?w("Unsupported declaration · line ","הצהרה לא נתמכת · שורה ")+errors.join(", "):
        repeated.length?w("Last value wins · ","הערך האחרון קובע · ")+repeated.join(", "):w("Supported declarations","הצהרות נתמכות")+" · "+raw.length+" / 1500";
      get("lint").setAttribute("data-invalid",String(errors.length>0));
      get("formatcss").disabled=!!errors.length||!raw.trim();
    }
    function hideCompletion(){completion=null;choice=0;if(get("complete"))get("complete").hidden=true;}
    function showCompletion(force){
      var box=cssBox();if(!box||designPage!=="code")return;
      var hint=codeCompletion(box.value,box.selectionStart,force);
      hideCompletion();if(!hint)return;completion=hint;paintHints();
    }
    function paintHints(){
      var strip=get("complete");strip.hidden=false;
      strip.innerHTML=completion.values.map(function(v,i){return '<button type="button" data-choice="'+i+'" aria-pressed="'+(i===choice)+'">'+esc(v)+'</button>';}).join("");
    }
    function acceptCompletion(index){
      var box=cssBox(),c=completion;if(!c||!box||!c.values[index])return;
      var inserted=c.values[index]+c.suffix,newValue=box.value.slice(0,c.from)+inserted+box.value.slice(c.to);
      if(newValue.length>1500)return;
      box.value=newValue;box.focus();box.setSelectionRange(c.from+inserted.length,c.from+inserted.length);
      hideCompletion();box.dispatchEvent(new Event("input",{bubbles:true}));
    }
    function designEvents(){
      var fields=get("fields");
      get("sizes").addEventListener("click",function(e){
        var b=e.target.closest("[data-width]");if(!b||!allowed())return;
        screenWidth=Number(b.dataset.width);updateWidth();fit28(get("card"));
      });
      fields.addEventListener("change",function(e){if(!allowed())return;if(e.target===get("designfile"))readDesignFile(e.target.files[0]);else if(e.target.dataset.fx)updatePreset();});
      fields.addEventListener("input",function(e){
        if(!allowed())return;
        if(e.target===cssBox()){markCode();if(!e.isComposing)showCompletion(false);}
        if(e.target.dataset.cssControl!==undefined||e.target.dataset.fx!==undefined){markCode();updatePreset();}
      });
      fields.addEventListener("keydown",function(e){
        if(!allowed()||e.isComposing||e.target!==cssBox())return;
        if(e.ctrlKey&&e.key===" "){e.preventDefault();showCompletion(true);return;}
        if(!completion)return;
        if(e.key==="Escape"){e.preventDefault();e.stopPropagation();hideCompletion();return;}
        if(e.key==="Enter"){e.preventDefault();acceptCompletion(choice);return;}
        if(["ArrowDown","ArrowUp"].includes(e.key)){e.preventDefault();choice=(choice+(e.key==="ArrowDown"?1:-1)+completion.values.length)%completion.values.length;paintHints();}
        else if(["ArrowRight","ArrowLeft","Home","End","Tab"].includes(e.key))hideCompletion();
      });
      fields.addEventListener("click",function(e){
        if(!allowed())return;
        var b=e.target.closest("button");
        if(!b){hideCompletion();return;}
        if(b.dataset.choice!==undefined){acceptCompletion(Number(b.dataset.choice));return;}
        hideCompletion();
        if(b.dataset.designpage){
          designPage=b.dataset.designpage;if(designPage==="code")advanced=true;
          goPage("style");return;
        }
        if(b===get("moredesign")){showAll=!showAll;renderFields();return;}
        if(b.dataset.preset!==undefined){
          var item=DESIGN_PALETTE[+b.dataset.preset];if(!item)return;
          writeFields({mkpMeasureCss:templateCss(item)});renderFields();
          say(w("Draft design · ","עיצוב בטיוטה · ")+(heb?item[1]:item[0]));return;
        }
        if(b===get("formatcss")){
          var css=parseStudio(cssBox().value);if(css.problems.length)return;
          var value=rulesText(css.rules,"\n");if(value.length>1500){say(w("Formatted CSS exceeds 1500 characters.","לאחר הסידור הקוד חורג מ־1500 תווים."));return;}writeFields({mkpMeasureCss:value});renderFields();return;
        }
        if(b===get("savedesign")){addDesign(makeDesign(get("designname").value));return;}
        if(b===get("exportdesign")){downloadDesign(makeDesign(get("designname").value||"Card"));return;}
        if(b===get("importdesign")){get("designfile").value="";get("designfile").click();return;}
        if(b===get("acceptdesign")&&imported){addDesign(Object.assign({},imported,{name:get("importname").value.trim()}));return;}
        if(b===get("cancelimport")){imported=null;renderFields();return;}
        if(b.dataset.book){
          var i=+b.dataset.number,x=book()[i];if(!x)return;
          if(b.dataset.book==="use")applyDesign(x);
          if(b.dataset.book==="out")downloadDesign(x);
          if(b.dataset.book==="delete"&&changeBook(book().filter(function(_,j){return j!==i;}))){
            renderFields();say(w("Removed from draft. Undo is available.","הוסר מהטיוטה. אפשר לבטל את הפעולה."));
          }
        }
      });
    }
    function extraDesignControls(local,global,base){
      function color(key,title,fallback){
        var value=local[key]||global[key]||fallback;
        return '<label class="mkx-control">'+title+'<input type="color" data-fx="'+key+'" value="'+(/^#[0-9a-f]{6}$/i.test(value)?value:"#144486")+'"></label>';
      }
      function choice(k,title,values,labels){
        return '<label class="mkx-field">'+title+'<select data-fx="'+k+'">'+values.map(function(val,i){
          return '<option value="'+esc(val)+'"'+((local[k]||"")===val?' selected':'')+'>'+labels[i]+'</option>';
        }).join("")+'</select></label>';
      }
      var inherit=w("Default","ברירת מחדל");
      return '<div class="mkd-format">'+color("--mkp-title",w("Title","כותרת"),base.label||"#35506d")+color("--mkp-symbol",w("Icon","סמל"),base.value||"#144486")+
        choice("font-weight",w("Weight","עובי הגופן"),["","400","500","600","700","800"],[inherit,"400","500","600","700","800"])+
        choice("box-shadow",w("Shadow","צל"),["","none",STUDIO_SHADOWS.Soft,STUDIO_SHADOWS.Strong],[inherit,w("None","ללא"),w("Soft","עדין"),w("Strong","מודגש")])+'</div>';
    }
    var tipStates=new WeakMap(),initialTip=options.mkpTooltipMode||"basic";
    function currentTip(){return tipStates.get(rows)||initialTip;}
    function pos(){var i=rows.findIndex(function(r){return r.key===activeKey;});return Math.max(0,i);}
    function attrIndex(k){return /^a(?:[0-9]|10)$/.test(k)?Number(k.slice(1)):-1;}
    function readField(r,k){return attrIndex(k)>=0?studioAttr(r.def,attrIndex(k)):(r.def.qDef||{})[k];}
    // Object-level changes share the same immutable history as measure drafts.
    var extras32=new WeakMap(),topic32="all",globalIcon32=false,originalOptions32=Object.assign({},options);
    originalOptions32.context33=cube.qContextSetExpression||"";
    options=Object.assign({},originalOptions32);
    function state32(){return extras32.get(rows)||{};}
    function stage32(delta,typing){
      if(!allowed())return;
      var next=rows.slice(),x=Object.assign({},state32(),delta);
      Object.keys(x).forEach(k=>{if(sameStudioObject(x[k],originalOptions32[k]))delete x[k];});
      extras32.set(next,x);commit(next,typing);
    }
    function dirty32(){return Object.keys(state32()).length>0;}
    function dimLabel32(x){
      var d=x&&x.qDef||{};
      return d.qLabel||(d.qFieldLabels||[])[0]||(d.qFieldDefs||[])[0]||x&&x.qLibraryId||"—";
    }
    function secondButton332(i){
      const r=rows[i];if(!r)return "";
      const has=!!(studioAttr(r.def,7).trim()||attrLink33(r.def,7));
      const label=has?w("Edit second value","עריכת ערך שני"):w("+ Add second value","+ הוספת ערך שני");
      return '<button class="mkb-edit" type="button" data-second332="'+i+'">'+label+'</button>';
    }
    function pages32(){
      if(tab==="filters33")return filters33();
      var x=state32(),dim=x.dimension||cube.qDimensions[0],presets=variants(options);
      function action(key,title){return '<button type="button" class="mkb-edit" data-op32="'+key+'">'+esc(title)+'</button>';}
      function line(title,buttons){return '<div class="line32"><bdi>'+esc(title)+'</bdi>'+buttons+'</div>';}
      if(tab==="dimensions"){
        return (rows.length?'<div class="v332-entry"><strong>'+w("Second value for this measure","ערך שני למדד הנבחר")+'</strong>'+
          line(titleOf(rows[pos()],pos()),secondButton332(pos()))+
          '<small>'+w("The same card keeps its current grouping.","הערך יתווסף לאותו כרטיס בלי לשנות את הפילוח.")+'</small></div>':"")+
          '<h3>'+w("Current dimension","ממד פעיל")+'</h3>'+
          (cube.qDimensions.length===1?line(dimLabel32(dim),presets.length<8?action("save",w("Save as alternative","שמירה כחלופה")):"")+
          '<h3>'+w("Alternatives","חלופות")+'</h3>'+presets.map((v,i)=>line(dimLabel32(v),action("swap"+i,w("Activate","הפעלה")))).join(""):
          w("Alternative dimensions require exactly one dimension.","כדי לשמור חלופות יש להגדיר ממד אחד."))+
          (x.legacyDim?line(dimLabel32(x.legacyDim),w("Imported","מיובא")):"");
      }
      if(tab==="advanced"){
        var count=identityFixes(cube).length;
        var probe=rows[pos()]&&tiles.find(t=>t.measure===rows[pos()].origin);
        var cell=probe&&probe.previewCell||rows[pos()]&&cells33[rows[pos()].origin], mi=rows[pos()]&&names[rows[pos()].origin],err=mi&&mi.qError;
        return '<h3>'+w("Main value from Qlik","הערך הראשי מהמקור")+'</h3>'+
          line("qText",esc(cell&&cell.qText!=null?String(cell.qText):"—"))+line("qNum",esc(cell&&cell.qNum!=null?String(cell.qNum):"—"))+
          (single335?line(w("Saved cube / fresh cube","קובייה שמורה / קובייה חדשה"),esc(cellText33(single335.original)+" / "+cellText33(single335.checked)))+
            guideHint(single335.used?w("Same expression recalculated by Qlik in the same selection state; fresh value shown.","אותו ביטוי חושב מחדש ב־Qlik באותו מצב בחירה; מוצג הערך החדש."):w("Qlik confirmed the zero; no replacement performed.","Qlik אימת את האפס; הערך לא הוחלף.")):"")+
          line(w("Selection state","מצב בחירה"),esc(state30()))+
          line(w("Object filter","סינון באובייקט"),esc(options.context33||"—"))+
          line(w("Include zeros","הצגת אפסים"),cube.qSuppressZero?w("No","לא"):w("Yes","כן"))+
          (err&&err.qErrorCode?line(w("Engine error","שגיאת מנוע"),esc(err.qErrorCode)):"")+
          '<h3>'+w("Data diagnostics","אבחון נתונים")+'</h3>'+
          line(w("Saved measures / dimensions","מדדים וממדים שמורים"),cube.qMeasures.length+" / "+cube.qDimensions.length)+
          line(w("Engine measures / dimensions","מדדים וממדים במנוע"),names.length+" / "+engineDims32)+
          line(w("Missing or duplicate IDs","מזהים חסרים או כפולים"),count+(count?action("repair",x.repair?w("Cancel repair","ביטול תיקון"):w("Repair on save","תיקון בשמירה")):""))+
          (count?guideHint(w("Review and save ID repairs separately.","יש לבדוק ולשמור תיקון מזהים בנפרד.")):"");
      }
      if(tab==="groups"){
        var names32=Array.from(new Set(rows.map(r=>name31(readField(r,"mkpGroup31"))).filter(Boolean)));
        var lid=esc(dialog.id||"mkp")+"-group32";
        if(cube.qDimensions.length===2)return guideHint(w("The second dimension supplies categories automatically.","הקטגוריות נקבעות לפי הממד השני."));
        return '<h3>'+w("Measure groups","קבוצות מדדים")+'</h3>'+
          (options.layoutMode!=="grouped"?action("enable",w("Use grouped cards","הפעלת כרטיסים משולבים")):"")+
          guideHint(w("Type the same name to combine measures. The first occurrence sets the order.","הקלידו שם זהה כדי לאחד מדדים. סדר הקבוצות נקבע לפי ההופעה הראשונה."))+
          '<datalist id="'+lid+'">'+names32.map(n=>'<option value="'+esc(n)+'"></option>').join("")+'</datalist>'+
          rows.map((r,i)=>line(titleOf(r,i),'<input aria-label="'+esc(titleOf(r,i))+'" dir="auto" maxlength="80" data-group32="'+i+'" list="'+lid+'" placeholder="'+w("General","כללי")+'" value="'+esc(readField(r,"mkpGroup31")||"")+'">')).join("");
      }
      return "";
    }
    function titles33(row){
      const d=row.def.qDef||{},dim=cube.qDimensions.length===1&&options.dimMode!=="trend"&&options.layoutMode!=="grouped",simple=cube.qDimensions.length===0&&options.layoutMode!=="grouped";
      function size(k,label){return '<label class="mkx-field">'+label+'<input type="number" min="8" max="72" step="1" data-setting="'+k+'" placeholder="'+w("Inherit","ברירת מחדל")+'"></label>';}
      return '<section class="m33-titles"><strong>'+w("Titles · selected measure","כותרות למדד הנבחר")+'</strong><div class="m33-line">'+
        size("mkpName33",fieldNames.mkpName33+" (px)")+(dim?size("mkpDim33",fieldNames.mkpDim33+" (px)"):"")+
        (dim||simple?'<label class="mkx-field">'+fieldNames.mkpCaption33+'<select data-setting="mkpCaption33">'+["","above","below","hidden"].map((k,i)=>'<option value="'+k+'"'+(k===d.mkpCaption33?' selected':'')+'>'+w(["Object default","Above value","Below value","Hide"][i],["ברירת מחדל","מעל הערך","מתחת לערך","הסתרה"][i])+'</option>').join("")+'</select></label>':"")+
        '</div><small>'+w("8–72 px. Clear to inherit. Explicit sizes override the card grid.","8–72 פיקסלים. גודל מפורש קודם לרשת הכרטיס. לרשת את ברירת המחדל יש לרוקן את השדה.")+'</small></section>';
    }
    function b33(k,label){return '<button type="button" class="mkb-edit" data-act33="'+k+'">'+label+'</button>';}
    // Only edit the exact syntax generated here. Leave custom set expressions intact.
    function clauses331(source){
      const s=String(source||"").trim();
      if(!s)return [];
      if(!s.startsWith("{<")||!s.endsWith(">}"))return null;
      const body=s.slice(2,-2),re=/\[([^\[\]\r\n]+)\](-?=)\{('(?:[^']|'')*'(?:,'(?:[^']|'')*')*)\}/y,items=[];
      let pos=0;
      while(pos<body.length){
        re.lastIndex=pos;const match=re.exec(body);
        if(!match||items.some(x=>x.field===match[1]))return null;
        const values=Array.from(match[3].matchAll(/'((?:[^']|'')*)'/g),m=>m[1].replace(/''/g,"'"));
        items.push({field:match[1],op:match[2],values,raw:match[0]});
        pos=re.lastIndex;
        if(pos<body.length&&(body[pos++]!==","||pos===body.length))return null;
      }
      return items;
    }
    function filters33(){
      return '<section class="m33-filter v331"><h3>'+w("Filter this object","סינון באובייקט")+'</h3>'+
        '<small>'+w("Choose a field, tick values and use Include or Exclude. Sheet selections stay unchanged.","בחרו שדה, סמנו ערכים ולחצו על כלול או אל תכלול. הבחירות בגיליון לא משתנות.")+'</small>'+
        '<div data-w-active331 class="v331-actions"></div>'+
        '<div class="v331-line"><label class="mkx-field">'+w("Field","שדה")+
        '<input data-w-field33 dir="auto" autocomplete="off" maxlength="500" placeholder="'+w("Search fields","חיפוש שדה")+'"></label>'+
        b33("load",w("Browse fields","בחירת שדה"))+'</div>'+
        '<div data-w-list33 class="v331-fields" hidden></div>'+
        '<div data-w-picker331 hidden><div class="v331-line"><label class="mkx-field">'+w("Values","ערכים")+
        '<input type="search" data-w-search331 dir="auto" placeholder="'+w("Search values","חיפוש ערכים")+'"></label>'+
        b33("chosen331",w("Selected","נבחרו")+' (0)')+'</div>'+
        '<div data-w-status331 role="status"></div><div data-w-rows331 class="v331-rows" role="group" aria-label="'+w("Field values","ערכי השדה")+'"></div>'+
        '<div class="v331-actions">'+b33("page331",w("Select visible","סימון המוצגים"))+b33("uncheck331",w("Uncheck all","ביטול סימון"))+
        b33("more331",w("More","עוד ערכים"))+b33("retry331",w("Retry","ניסיון חוזר"))+'</div></div>'+
        '<details data-w-manual331><summary>'+w("Enter additional values manually","הזנת ערכים נוספים ידנית")+'</summary>'+
        '<label class="mkx-field">'+w("One value per line","ערך אחד בכל שורה")+'<textarea data-w-values33 rows="2" dir="auto"></textarea></label></details>'+
        '<div class="v331-actions">'+b33("include",w("Include","כלול"))+b33("exclude",w("Exclude","אל תכלול"))+
        b33("remove331",w("Remove field","הסרת השדה"))+b33("reset",w("Clear filter","ניקוי סינון"))+'</div>'+
        '<p data-w-result33 role="status"></p>'+
        '<details data-w-advanced331><summary>'+w("Active set · advanced","סינון פעיל · מתקדם")+'</summary>'+
        '<label class="mkx-field">'+w("A measure with its own set may override this filter.","ביטוי עם סינון משלו עשוי לגבור על הסינון הזה.")+
        '<textarea data-w-set33 rows="3" maxlength="24000" dir="ltr">'+esc(options.context33)+'</textarea></label></details>'+
        b33("test",w("Test on current measure","בדיקה על המדד הנוכחי"))+'</section>';
    }
    var picker331=null;
    function mount331(){
      const field=get("field33"),manual=get("values33"),query=get("search331"),list=get("list33"),box=get("rows331"),status=get("status331");
      const here=()=>tab==="filters33"&&get("field33")===field&&active&&dialog.open;
      const button=k=>work.querySelector('[data-act33="'+k+'"]');
      let names=[],suggestions=[],activeItems=[],current=null,fieldTimer,searchTimer,showList=false;
      function activeFilters(){
        activeItems=clauses331(options.context33);
        const chips=get("active331");
        chips.innerHTML=(activeItems||[]).map((a,i)=>b33("saved331-"+i,'<bdi>'+esc(a.field)+'</bdi> · '+(a.op==="="?w("Include","כלול"):w("Exclude","אל תכלול"))+' ('+a.values.length+')')).join("");
        chips.hidden=!chips.textContent;
        button("remove331").hidden=!(activeItems||[]).some(a=>a.field===field.value);
        if(activeItems===null)get("advanced331").open=true;
      }
      function suggest(all){
        const needle=all?"":field.value.toLowerCase();
        suggestions=names.filter(n=>n.toLowerCase().includes(needle)).slice(0,80);
        list.innerHTML=suggestions.map((n,i)=>b33("field331-"+i,'<bdi>'+esc(n)+'</bdi>')).join("");
        list.hidden=!showList||!suggestions.length;
      }
      function loadFields(){
        fields27().then(a=>{
          if(!here())return;
          names=a||[];
          if(!names.length){if(!current)get("result33").textContent=w("Field list unavailable. Enter a field and press Enter.","רשימת השדות אינה זמינה. הזינו שם שדה ולחצו Enter.");return;}
          if(showList)suggest(false);
          if(!current&&names.includes(field.value))choose(field.value);
        });
      }
      function draw(p){
        if(!here()||current!==p)return;
        const needle=query.value.trim().toLowerCase(),values=p.only?p.selected:p.all,visible=[];
        for(const v of values){
          if(needle&&!v.toLowerCase().includes(needle))continue;
          visible.push(v);if(visible.length>p.limit)break;
        }
        const more=visible.length>p.limit,remote=!p.only&&p.offset<p.total;
        p.visible=visible.slice(0,p.limit);
        const top=box.scrollTop;
        box.innerHTML=p.visible.map((v,i)=>'<label class="v331-option"><input type="checkbox" data-vpick="'+i+'"><bdi dir="auto">'+esc(v||w("(empty string)","(מחרוזת ריקה)"))+'</bdi></label>').join("");
        box.querySelectorAll("[data-vpick]").forEach((el,i)=>{el.checked=p.selected.has(p.visible[i]);});
        box.scrollTop=top||0;box.hidden=!p.visible.length;
        button("more331").hidden=!more&&(!remote||p.error);
        button("more331").disabled=p.busy;
        button("more331").textContent=more?w("Show more","הצגת עוד"):needle?w("Continue search","המשך חיפוש"):w("Load more","טעינת עוד");
        button("page331").disabled=!p.visible.length;
        button("retry331").hidden=!p.error;
        status.textContent=p.busy?w("Loading values…","טוען ערכים…"):p.error?w("Could not load values. Retry or enter them manually.","טעינת הערכים נכשלה. נסו שוב או הזינו ידנית."):
          (!visible.length?(remote?w("No match yet. ","אין התאמה בינתיים. "):w("No matching values. ","לא נמצאו ערכים. ")):"")+
          (p.only?w("Selected only","מסומנים בלבד"):w("Loaded ","נטענו ")+p.offset+" / "+p.total)+
          (p.skipped?w(" · Some values cannot be used as literals"," · חלק מהערכים אינם זמינים לסינון ישיר"):"");
        p.more=more;counts(p);
      }
      function counts(p){
        button("chosen331").textContent=(p.only?w("All values","כל הערכים"):w("Selected","נבחרו"))+" ("+p.selected.size+")";
        button("chosen331").setAttribute("aria-pressed",String(p.only));
        button("uncheck331").disabled=!p.selected.size;
      }
      // Bounded, read-only list pages. Never issue a selection or accept a search.
      async function page(p){
        if(!here()||current!==p||p.busy||p.offset>=p.total)return;
        const state=state30(),def={qDef:{qFieldDefs:[p.name],qSortCriterias:[{qSortByState:0,qSortByNumeric:1,qSortByAscii:1}]},
          qShowAlternatives:true,qInitialDataFetch:[{qTop:p.offset,qLeft:0,qWidth:1,qHeight:2000}]};
        if(state&&state!=="<inherited>")def.qStateName=state;
        p.busy=true;p.error=false;draw(p);
        try{
          const layout=await quickRead(app,{qListObjectDef:def},x=>!!x.qListObject);
          if(!here()||current!==p)return;
          const obj=layout.qListObject,first=obj.qDataPages&&obj.qDataPages[0],rows=first&&first.qMatrix||[];
          const total=obj.qSize&&obj.qSize.qcy;
          if(obj.qError&&obj.qError.qErrorCode||obj.qDimensionInfo&&obj.qDimensionInfo.qError&&obj.qDimensionInfo.qError.qErrorCode||
             first&&first.qArea&&first.qArea.qTop!=null&&first.qArea.qTop!==p.offset||
             !rows.length&&total!==0)throw Error("list");
          for(const row of rows){
            const cell=row[0],v=cell&&cell.qText;
            if(!cell||cell.qIsNull||cell.qElemNumber<0||typeof v!=="string"||v.includes("$(")||/[\x00\r\n]/.test(v)){p.skipped++;continue;}
            p.all.add(v);
          }
          p.offset+=rows.length;p.total=Number.isFinite(total)?total:p.offset;
        }catch(_){p.error=true;}
        finally{p.busy=false;draw(p);}
      }
      function choose(name){
        clearTimeout(fieldTimer);showList=false;list.hidden=true;
        if(!here()||!quickField(name))return;
        field.value=name;get("picker331").hidden=false;
        get("result33").textContent="";
        if(current&&current.name===name)return;
        query.value="";manual.value="";box.scrollTop=0;
        const saved=(activeItems||[]).find(a=>a.field===name);
        current={name,selected:new Set(saved?saved.values:[]),all:new Set(),limit:80,offset:0,total:Infinity,skipped:0,only:false};
        activeFilters();page(current);
      }
      field.addEventListener("focus",()=>{showList=true;suggest(true);});
      field.addEventListener("input",()=>{
        clearTimeout(fieldTimer);showList=true;suggest(false);
        current=null;manual.value="";get("picker331").hidden=true;get("result33").textContent="";activeFilters();
        if(names.includes(field.value))fieldTimer=setTimeout(()=>choose(field.value),220);
      });
      field.addEventListener("change",()=>{if(names.includes(field.value)||!names.length)choose(field.value);});
      field.addEventListener("keydown",e=>{
        if(e.key==="Enter"){e.preventDefault();e.stopPropagation();choose(suggestions.length===1&&!names.includes(field.value)?suggestions[0]:field.value);}
        if(e.key==="Escape"&&!list.hidden){e.preventDefault();e.stopPropagation();list.hidden=true;showList=false;}
      });
      field.addEventListener("blur",()=>{setTimeout(()=>{if(here()&&!list.contains(document.activeElement)&&document.activeElement!==field){showList=false;list.hidden=true;}},150);});
      query.addEventListener("input",()=>{
        const p=current;if(!p)return;
        p.limit=80;box.scrollTop=0;clearTimeout(searchTimer);
        searchTimer=setTimeout(()=>{if(here()&&current===p)draw(p);},120);
      });
      box.addEventListener("change",e=>{
        const p=current,i=e.target.dataset.vpick;
        if(!p||i===undefined||p.visible[i]===undefined)return;
        if(e.target.checked)p.selected.add(p.visible[i]);else p.selected.delete(p.visible[i]);
        if(p.only)draw(p);else counts(p);
      });
      function action(a){
        if(!here())return;
        const out=get("result33");
        if(a==="load"){field.focus();showList=true;suggest(true);if(!names.length)loadFields();return;}
        if(a.startsWith("field331-")){choose(suggestions[+a.slice(9)]);return;}
        if(a.startsWith("saved331-")){const item=activeItems[+a.slice(9)];if(item){current=null;choose(item.field);}return;}
        const p=current;
        if(a==="reset"){current=null;field.value=manual.value="";get("picker331").hidden=list.hidden=true;showList=false;return "";}
        if(p){
          if(a==="chosen331"){p.only=!p.only;p.limit=80;query.value="";box.scrollTop=0;draw(p);return;}
          if(a==="more331"){if(p.more){p.limit+=80;draw(p);}else{p.limit+=80;page(p);}return;}
          if(a==="retry331"){page(p);return;}
          if(a==="page331"){p.visible.forEach(v=>p.selected.add(v));draw(p);return;}
          if(a==="uncheck331"){p.selected.clear();p.only=false;draw(p);return;}
        }
        if(!["include","exclude","remove331"].includes(a))return;
        const name=field.value,ref=quickField(name),selected=new Set(p&&p.name===name?p.selected:[]);
        manual.value.split(/\r?\n/).map(v=>v.trim()).filter(Boolean).forEach(v=>selected.add(v));
        if(!ref||a!=="remove331"&&(!selected.size||Array.from(selected).some(v=>v.includes("$(")))){
          out.textContent=w("Choose a field and at least one value.","בחרו שדה וסמנו לפחות ערך אחד.");return;
        }
        if(!activeItems){out.textContent=w("Custom expression. Edit it in Advanced or clear it first.","ביטוי מותאם אישית. ערכו אותו במצב מתקדם או נקו אותו תחילה.");return;}
        const parts=activeItems.filter(x=>x.field!==name).map(x=>x.raw);
        if(a!=="remove331")parts.push(ref+(a==="exclude"?"-=":"=")+"{"+Array.from(selected,v=>"'"+v.replace(/'/g,"''")+"'").join(",")+"}");
        const code=parts.length?"{<"+parts.join(",")+">}":"";
        if(code.length>24000){out.textContent=w("Too many values. Narrow your selection.","נבחרו יותר מדי ערכים. צמצמו את הבחירה.");return;}
        if(p){p.selected=a==="remove331"?new Set():selected;p.only=false;draw(p);}
        manual.value="";return code;
      }
      get("set33").value=options.context33||"";activeFilters();loadFields();
      if(activeItems&&activeItems.length===1)choose(activeItems[0].field);
      return {action,refresh:activeFilters};
    }
    function fxButton33(k){
      return '<button type="button" class="mkb-edit m33-fx" data-edit33="'+k+'">ƒx · '+w("Fields & measures","שדות ומדדים")+'</button>';
    }
    var ticket33=0,libNames33=new Map(),samples33=new Map();
    function pane33(){
      return '<section class="m33-pane" hidden data-w-pane33><div class="m33-line"><h3 data-w-heading33></h3>'+b33("cancel",w("Back","חזרה"))+'</div>'+
      '<textarea rows="6" dir="ltr" spellcheck="false" maxlength="24000" data-w-code33 aria-label="Qlik expression"></textarea>'+
      '<div class="m33-line">'+b33("fields",w("Fields","שדות"))+b33("dimensions",w("Master dimensions","ממדי מאסטר"))+b33("masters",w("Master measures","מדדי מאסטר"))+b33("local",w("This KPI","מדדים באובייקט"))+'</div>'+
      '<div class="m33-line"><input type="search" data-w-find33 placeholder="'+w("Search","חיפוש")+'" aria-label="'+w("Search","חיפוש")+'">'+
      '<select data-w-aggr33 aria-label="Aggregation">'+["Field","Only","Sum","Avg","Count","Distinct","Min","Max"].map(x=>'<option value="'+x+'">'+x+'</option>').join("")+'</select></div>'+
      '<div class="m33-items" data-w-items33></div><p data-w-msg33 role="status"></p>'+
      '<div class="m33-line">'+b33("testfx",w("Test in Qlik","בדיקה ב־Qlik"))+b33("savefx",w("Apply to draft","הוספה לטיוטה"))+'</div></section>';
    }
    function use33(k,code,linked){
      if(!allowed())return;
      if(k==="new33"){
        tab="measures";get("filter32").value="";append([{def:{qDef:{qDef:code,qLabel:""}},name:code}]);return;
      }
      if(k==="main"){
        const next=rows.slice(),i=pos();
        if(next[i].def.qLibraryId)return;
        next[i]=edit(next[i],code);commit(next);
      }else{
        const i=pos(),row=rows[i],next=rows.slice(),def=Object.assign({},row.def,{qDef:Object.assign({},row.def.qDef)});
        putAttr(def,attrIndex(k),code,linked&&linked.id);
        if(k==="a7"){
          if(code.trim()||linked){
            if(def.qDef.mkpCompareMode!=="beside")def.qDef.mkpCompareMode="on";
          }else def.qDef.mkpCompareMode="off";
          if(linked)def.qDef.mkpBenchLabel=linked.label.slice(0,160);
        }
        next[i]=Object.assign({},row,{def:def});commit(next);
      }
      render();
    }
    function bind33(){
      work.addEventListener("click",function(e){
        const b=e.target.closest("[data-second332]");
        if(!b||!allowed())return;
        open30(+b.dataset.second332,"second","a7");
      });
      work.addEventListener("click",e=>{
        const b=e.target.closest("[data-wrap331]");
        if(!b||!allowed()||tab!=="second")return;
        const r=rows[pos()],field=raw331(studioAttr(r.def,7)),op=b.dataset.wrap331;
        if(!field||!["Sum","Avg","Only","Count","Min","Max"].includes(op)||attrLink33(r.def,7))return;
        const code=op+"("+field+")",mode=readField(r,"mkpCompareMode")==="beside"?"beside":"on";
        get("fields").querySelector('[data-setting="a7"]').value=code;
        get("fields").querySelector('[data-setting="mkpCompareMode"]').value=mode;
        writeFields({a7:code,mkpCompareMode:mode});tools331();
      });
      const panel=get("pane33"),box=get("code33"),msg=get("msg33"),items=get("items33");
      let checked33=null,key,focus,entries=[],source="",token=0,selectedKey,locked=false;
      function visible(){return !panel.hidden&&allowed()&&(key==="new33"||rows[pos()]&&rows[pos()].key===selectedKey);}
      function close(){
        token++;ticket33++;panel.hidden=true;box.value="";items.textContent="";entries=[];
        work.querySelectorAll("[data-inert33]").forEach(n=>{n.removeAttribute("inert");n.removeAttribute("data-inert33");});
        if(focus&&focus.isConnected)focus.focus();
      }
      function editFx(k,button){
        checked33=null;key=k;focus=button;selectedKey=rows[pos()]&&rows[pos()].key;
        const r=rows[pos()],id=k==="main"?r.def.qLibraryId:attrLink33(r&&r.def,attrIndex(k));
        locked=k==="main"&&!!id;
        get("heading33").textContent=k==="new33"?w("New measure","מדד חדש"):k==="main"?w("Main expression","ביטוי ראשי"):fieldNames[k];
        box.value=k==="new33"?"":k==="main"?formula(r):readField(r,k);box.readOnly=locked;
        get("find33").value="";source="";entries=[];items.textContent="";
        get("aggr33").value="Field";
        msg.textContent=id?w("Linked master · ","מדד מאסטר מקושר · ")+(libNames33.get(id)||id)+(locked?"":w(" · Applying a formula replaces the link."," · החלת ביטוי תחליף את הקישור.")):w("Select text to replace it. Test before applying.","ניתן לסמן טקסט להחלפה ולבדוק לפני שמירה.");
        panel.querySelector('[data-act33="savefx"]').disabled=locked;
        panel.hidden=false;
        Array.from(work.children||[]).forEach(n=>{if(n!==panel&&!n.hasAttribute("inert")){n.setAttribute("inert","");n.setAttribute("data-inert33","");}});
        box.focus();
      }
      function list(){
        const query=get("find33").value.toLowerCase().trim();
        let count=0;
        items.innerHTML=entries.map((it,i)=>{
          if(!(it.label+" "+(it.id||"")).toLowerCase().includes(query)||++count>60)return "";
          return '<div class="line32"><bdi>'+esc(it.label)+'</bdi><div>'+b33("insert"+i,w("Insert","הוספה"))+
            (source==="masters"&&key==="a7"?b33("link"+i,w("Link","קישור")):"")+'</div></div>';
        }).join("");
        msg.textContent=String(count)+(count>60?w(" · Showing 60. Refine your search."," · מוצגות 60 תוצאות. צמצמו את החיפוש."):"");
      }
      async function catalog(kind){
        if(locked)return;
        const stamp=++token;source=kind;items.textContent="";entries=[];get("find33").value="";
        msg.textContent=w("Loading…","טוען…");
        try{
          let arr;
          if(kind==="fields")arr=(await fields27()).map(label=>({label}));
          else if(kind==="local")arr=rows.map((r,i)=>({label:titleOf(r,i),code:formula(r),id:r.def.qLibraryId})).filter(x=>x.code||x.id);
          else arr=await catalog33(app,kind);
          if(!visible()||stamp!==token)return;
          entries=arr;list();
        }catch(_){if(stamp===token)msg.textContent=w("List unavailable. Retry or enter a formula.","הרשימה אינה זמינה. נסו שוב או הזינו ביטוי.");}
      }
      async function insert(i,link){
        const it=entries[i],stamp=++token;if(!it||locked)return;
        if(link){libNames33.set(it.id,it.label);close();use33(key,"",it);return;}
        let raw=it.code;
        try{
          if(source==="dimensions"){
            const model=app.model&&app.model.getDimension?await app.model.getDimension(it.id):await app.getDimension(it.id);
            const reply=typeof model.getProperties==="function"?await model.getProperties():model.properties||model;
            const d=(reply.qProp||reply).qDim,fields=d&&d.qFieldDefs;
            if(!fields||fields.length!==1)throw Error();
            raw=fields[0];if(/^=/.test(raw))raw="("+raw.slice(1)+")";
            else if(!/^\[.*\]$/.test(raw))raw=quickField(raw);
          }else if(source==="masters"||it.id){
            if(!it.label||it.label===it.id||entries.filter(x=>x.label===it.label).length!==1)throw Error();
            raw=quickField(it.label);
          }else if(source==="fields")raw=quickField(it.label);
          if(!raw)throw Error();
          if(!visible()||stamp!==token)return;
          if(source==="dimensions"||source==="fields"){
            const op=get("aggr33").value;
            if(op!=="Field")raw=op==="Distinct"?"Count(DISTINCT "+raw+")":op+"("+raw+")";
          }
          if(source==="local"&&!it.id)raw="("+raw.replace(/^\s*=/,"")+")";
          let a=box.selectionStart??box.value.length,b=box.selectionEnd??a;
          const next=box.value.slice(0,a)+raw+box.value.slice(b);
          if(next.length>24000)throw Error();
          box.value=next;box.focus();if(box.setSelectionRange)box.setSelectionRange(a+raw.length,a+raw.length);
          msg.textContent="";
        }catch(_){if(stamp===token)msg.textContent=w("Cannot insert a composite dimension or ambiguous item. Use a field or a unique name.","לא ניתן להוסיף ממד מורכב או פריט לא חד־משמעי. בחרו שדה או שם ייחודי.");}
      }
      async function test(code,out,master){
        let testedCell=null;checked33=null;const stamp=++ticket33,st=state30(),context=options.context33||"";
        if(!master&&!code.trim()){out.textContent=w("Enter a formula.","הזינו ביטוי.");return;}
        out.textContent=w("Checking…","בודק…");
        async function evaluate(set,dims){
          const q={qDimensions:dims,qMeasures:[master?{qLibraryId:master,qDef:{}}:{qDef:{qDef:code}}],
            qContextSetExpression:set,qSuppressZero:false,qInitialDataFetch:[{qTop:0,qLeft:0,qHeight:1,qWidth:dims.length+1}]};
          if(st&&st!=="<inherited>")q.qStateName=st;
          const result=await quickRead(app,{qHyperCubeDef:q},x=>!!x.qHyperCube);
          const h=result.qHyperCube,first=h.qDataPages&&h.qDataPages[0],row=first&&first.qMatrix&&first.qMatrix[0],c=row&&row[dims.length];
          const err=h.qError||h.qMeasureInfo&&h.qMeasureInfo[0]&&h.qMeasureInfo[0].qError;
          if(err&&err.qErrorCode)return w("Engine error ","שגיאת מנוע ")+err.qErrorCode+" "+(err.qErrorMessage||"");
          if(!set&&!dims.length)testedCell=c;
          return c?(dims.length?row.slice(0,dims.length).map(x=>x.qText).join(" / ")+" → ":"")+cellText33(c)+(Number.isFinite(cellNumber(c))?" · qNum="+c.qNum:""):w("No row","אין שורה");
        }
        try{
          const plain=await evaluate("",[]);
          if(stamp!==ticket33)return;
          let text=w("Isolated KPI","מדד ללא ממד וסינון האובייקט")+" · "+plain;
          const dims=state32().legacyDim?[state32().legacyDim]:state32().dimension?[state32().dimension]:cube.qDimensions;
          if(context||dims.length)text+="\n"+w("Filtered / first row","בהקשר האובייקט / שורה ראשונה")+" · "+await evaluate(context,dims);
          if(key==="main"&&out===msg&&rows[pos()]){
            const r=rows[pos()],liveTile=tiles.find(z=>z.measure===r.origin);
            const c=liveTile&&liveTile.previewCell;
            if(c)text+="\n"+w("Saved card · first value","כרטיס שמור · ערך ראשון")+" · "+cellText33(c)+(Number.isFinite(cellNumber(c))?" · qNum="+c.qNum:"");
          }
          if(stamp===ticket33){
            if(out===msg&&!master&&!context&&!dims.length&&testedCell&&(key==="main"||key==="new33"))checked33={code,cell:testedCell};
            out.textContent=text;
          }
        }catch(_){if(stamp===ticket33)out.textContent=w("Qlik could not run this test. Check access, fields and syntax.","הבדיקה לא הושלמה. בדקו הרשאות, שדות ותחביר.");}
      }
      function applySet(code){
        stage32({context33:code},get("set33")===document.activeElement?"filter33":null);get("set33").value=code;if(picker331)picker331.refresh();
        ticket33++;get("result33").textContent="";
      }
      function filter(action){
        let out=get("result33");
        if(action==="test"){
          const r=rows[pos()];if(r)test(formula(r),out,r.def.qLibraryId);else out.textContent=w("Add a measure","הוסיפו מדד");return;
        }
        if(!picker331)return;
        const code=picker331.action(action);
        if(typeof code==="string"){
          applySet(code);
          get("result33").textContent=w("Draft updated. Save to apply.","הטיוטה עודכנה. שמרו כדי להחיל את השינויים.");
        }
      }
      work.addEventListener("start-expression33",()=>editFx("new33",get("newkpi")));
      get("find33").addEventListener("input",list);
      box.addEventListener("input",()=>{ticket33++;msg.textContent="";});
      work.addEventListener("input",e=>{if(e.target===get("set33"))applySet(e.target.value);});
      dialog.addEventListener("cancel",e=>{if(!panel.hidden){e.preventDefault();e.stopImmediatePropagation();close();}},true);
      dialog.addEventListener("close",()=>{if(!panel.hidden)close();});
      work.addEventListener("click",e=>{
        const b=e.target.closest("button");if(!b||!allowed())return;
        if(b.dataset.edit33!==undefined){
          const k=b.dataset.edit33;
          if(/^\d+$/.test(k)){activeKey=rows[+k].key;editFx("main",b);}else editFx(k,b);return;
        }
        const a=b.dataset.act33;if(!a)return;
        if(panel.hidden){if(tab==="filters33")filter(a);return;}
        if(a==="cancel")return close();
        if(!visible())return;
        if(["masters","fields","dimensions","local"].includes(a))return catalog(a);
        if(/^(insert|link)\d+$/.test(a))return insert(+a.replace(/\D/g,""),a.startsWith("link"));
        if(a==="testfx"){
          const existing=key==="a7"&&attrLink33(rows[pos()].def,7);
          return test(box.value,msg,locked?rows[pos()].def.qLibraryId:!box.value.trim()&&existing||null);
        }
        if(a==="savefx"&&!locked){
          const code=box.value;if((key==="main"||key==="new33")&&!code.trim()){msg.textContent=w("An expression is required","נדרש ביטוי");return;}
          close();use33(key,code,null);
          const r=rows[pos()];
          if(checked33&&r&&code===checked33.code&&formula(r)===code){
            samples33.set(r.key,checked33);updateSample();
          }
        }
      });
    }

    function objectDesign32(controls){
      return '<details class="obj32"><summary>'+w("Object design and CSS","עיצוב כללי ו־CSS")+'</summary><label class="mkx-field">'+w("Theme","ערכת נושא")+
        '<select data-global32="mkpPreset">'+Object.keys(PRESETS).map(k=>'<option value="'+esc(k)+'"'+(k===(options.mkpPreset||"classic")?" selected":"")+'>'+esc(k)+'</option>').join("")+'</select></label>'+
        controls+'<label class="mkx-field">'+w("CSS for all cards","CSS לכל הכרטיסים")+'<textarea data-global32="mkpCss" maxlength="1500" dir="ltr" rows="4">'+esc(options.mkpCss||"")+'</textarea></label><small data-w-invalid32></small></details>';
    }
    function events32(){
      var fields=get("fields");
      function update(e){
        if(!allowed())return;
        var node=e.target,k=node.dataset.global32,i=node.dataset.group32;
        if(i!==undefined&&e.type==="input"&&rows[+i]){
          var next=rows.slice(),r=next[+i];
          next[+i]=Object.assign({},r,{def:Object.assign({},r.def,{qDef:Object.assign({},r.def.qDef,{mkpGroup31:node.value})})});
          activeKey=r.key;commit(next,"group32-"+r.key);return;
        }
        var rule=node.dataset.rule32;
        if(rule&&e.type==="input"){
          var parsed=parseStudio(options.mkpCss);
          if(parsed.problems.length){get("invalid32").textContent=parsed.problems.join(", ");return;}
          parsed.rules[rule]=node.type==="range"?(+node.value?node.value+"px":"0"):node.value;
          if(rule==="border-width"&&+node.value>0)parsed.rules["border-style"]="solid";
          var raw=rulesText(parsed.rules);
          fields.querySelector('[data-global32="mkpCss"]').value=raw;
          var out=fields.querySelector('[data-output32="'+rule+'"]');
          if(out)out.textContent=node.value+" px";
          stage32({mkpCss:raw},"global-"+rule);return;
        }
        if(k==="mkpPreset"&&e.type==="change"){
          if(k==="mkpPreset")stage32({mkpPreset:node.value});
          renderFields();fields.querySelector(".obj32").open=true;
          get("invalid32").textContent=parseStudio(options.mkpCss).problems.join(", ");return;
        }
        if(k==="mkpCss"&&e.type==="input"){
          stage32({[k]:node.value},k==="mkpCss"?k:null);
          get("invalid32").textContent=parseStudio(options.mkpCss).problems.join(", ");
        }
        if(node===get("topic32")&&e.type==="change"){topic32=node.value;iconPage=0;iconResults();}
        if(node===get("iconall32")&&e.type==="change"){globalIcon32=node.checked;iconResults();}
      }
      fields.addEventListener("input",update);fields.addEventListener("change",update);
      fields.addEventListener("click",function(e){
        if(!allowed())return;
        var op=e.target.dataset.op32;if(!op)return;
        var p=variants(options).slice(),dim=state32().dimension||cube.qDimensions[0];
        if(op==="save"&&dim&&p.length<8){p.push(dim);stage32({mkpDimPresets:p});}
        if(/^swap[0-7]$/.test(op)&&p[+op.slice(4)]){
          var i=+op.slice(4),other=p[i];p[i]=dim;stage32({dimension:other,mkpDimPresets:p});
        }
        if(op==="enable")stage32({layoutMode:"grouped"});
        if(op==="repair")stage32({repair:state32().repair?undefined:true});
        renderFields();
      });
      get("filter32").addEventListener("input",filter32);
    }
    function filter32(){
      var q=get("filter32").value.trim().toLowerCase();
      get("list").querySelectorAll("[data-slot]").forEach(function(node){
        var i=Number(node.dataset.slot),r=rows[i];
        node.hidden=!!q&&!(titleOf(r,i)+" "+formula(r)).toLowerCase().includes(q);
      });
    }
    function addImport32(command,plan,labels){
      if(!allowed())return false;
      var legacy=command==="legacy-import",items=legacy?plan.measures:plan;
      var used=new Set(rows.map(r=>measureKey(r.def)).filter(Boolean)),delta={};
      var entries=items.map(function(item){
        var d=portableMeasure(item,!legacy),key=d&&measureKey(d);
        if(!key||used.has(key))return null;
        used.add(key);return {def:d,name:d.qDef&&d.qDef.qLabel||labels&&labels.get(d.qLibraryId)||d.qLibraryId||"KPI"};
      });
      if(entries.some(x=>!x)||rows.length+entries.length>MAX_MEASURES){say(w("Duplicate or limit of 12 measures.","מדד כפול או חריגה מ־12 מדדים."));return false;}
      if(legacy&&plan.dim){
        if(axisNow()||cube.qDimensions.length||state32().legacyDim||!portableLegacyDimension(plan.dim))return false;
        delta.legacyDim=portableLegacyDimension(plan.dim);
      }
      if(legacy&&plan.css){
        if(String(options.mkpCss||"").trim()||parseStudio(plan.css).problems.length)return false;
        delta.mkpCss=plan.css;
      }
      tab="measures";get("filter32").value="";append(entries,delta);return true;
    }
    function summary32(){
      var x=state32(),labels={context33:w("Object filter","סינון באובייקט"),dimension:w("Dimension","ממד"),legacyDim:w("Imported dimension","ממד מיובא"),repair:w("Repair IDs","תיקון מזהים"),mkpDimPresets:w("Alternatives","חלופות"),mkpPreset:w("Theme","ערכת נושא"),mkpCss:"CSS",mkpCatalogIcon:w("Default icon","סמל ברירת מחדל"),layoutMode:w("Layout","פריסה")};
      return Object.keys(x).map(k=>'<div>'+labels[k]+' · <bdi>'+esc(k==="dimension"||k==="legacyDim"?dimLabel32(x[k]):k==="mkpDimPresets"?x[k].map(dimLabel32).join(", "):String(x[k]||"—"))+'</bdi></div>').join("");
    }
    var tabs=[
      ["measures","list-ordered",w("Measures","מדדים")],["second","columns-2",w("Second value","ערך שני")],["style","sliders-horizontal",w("Design","עיצוב")],
      ["icons","shapes",w("Icons","סמלים")],["tips","message-square-text",w("Tooltip","מידע נוסף")],
      ["goal","target",w("Target","יעד")],["rules","eye",w("Rules","תנאים")],
      ["groups","layers",w("Groups","קבוצות")],["dimensions","columns-3",w("Dimensions","ממדים")],
      ["filters33","filter",w("Filters","סינון")],["imports","download",w("Import","ייבוא")],["advanced","settings",w("Diagnostics","אבחון")]
    ];
    function studioNav(){
      return '<div class="mkx-top"><div class="mkx-select"><label>'+w("Editing","עריכת מדד")+
        '<select data-w-scope></select></label><div class="mkx-switch">'+
        btn('simple',w('Simple','בסיסי'))+btn('expert',w('Advanced','מתקדם'))+'</div></div>'+
        '<div class="mkx-tabs" role="group" aria-label="'+w("Settings","הגדרות")+'">'+tabs.map(function(t){
          return '<button type="button" data-page="'+t[0]+'">'+glyph(t[1])+'<span>'+t[2]+'</span></button>';
        }).join("")+'</div></div>';
    }
    function sampleBox(){
      return '<aside class="mkx-sample"><div class="mkx-eyebrow">'+glyph("eye")+w("Card preview","תצוגה מקדימה")+'</div>'+
        sizeMenu()+'<div class="mkd-stage"><div data-w-card></div></div><div data-w-tipnote></div><p data-w-sampleinfo></p><div class="mkx-help" data-w-help></div></aside>';
    }
    // Cache only the active KPI, invalidate on a formula, context or dimension change.
    var preview331=null;
    function raw331(value){
      const m=String(value||"").trim().match(/^=?\s*(?:(Sum|Avg|Only|Count|Min|Max)\(\s*(\[[^\]]+\])\s*\)|(\[[^\]]+\]))$/i);
      return m&&(m[2]||m[3]);
    }
    function tools331(){
      const area=get("tools331"),status=get("note331"),row=rows[pos()];
      if(!area||!row)return;
      area.hidden=!raw331(studioAttr(row.def,7))||!!attrLink33(row.def,7);
      status.textContent=preview331&&preview331.key===row.key?preview331.note:"";
    }
    function secondPreview331(r,old,compare,tile){
      const code=studioAttr(r.def,7).trim(),id=attrLink33(r.def,7),d=r.def.qDef||{};
      const enabled=d.mkpCompareMode!=="off"&&(d.mkpCompareMode==="on"||d.mkpCompareMode==="beside"||options.mkpInlineComparison);
      const context=options.context33||"",x=state32(),axis=axisNow();
      const dims=x.legacyDim?[x.legacyDim]:x.dimension?[x.dimension]:axis&&axis.field?[{qDef:{qFieldDefs:[axis.field]}}]:cube.qDimensions;
      const st=state30(),signature=JSON.stringify([r.key,code,id,formula(r),r.def.qLibraryId,context,st,dims]);
      if(compare||!enabled||(!code&&!id)){
        if(preview331)clearTimeout(preview331.timer);
        preview331=null;return null;
      }
      const prior=old&&old.def;
      if(prior&&tile&&formula(old)===formula(r)&&studioAttr(prior,7).trim()===code&&attrLink33(prior,7)===id&&
        !x.dimension&&!x.legacyDim&&!(axis&&axis.field)&&context===(cube.qContextSetExpression||"")&&usableText(getAttr(tile.previewAttrs,7))){
        if(preview331)clearTimeout(preview331.timer);
        preview331=null;return null;
      }
      if(preview331&&preview331.signature===signature)return preview331;
      if(preview331)clearTimeout(preview331.timer);
      const job=preview331={signature,key:r.key,note:w("Calculating the second value…","מחשב את הערך השני…")};
      function valid(){return preview331===job&&allowed()&&rows[pos()]&&rows[pos()].key===r.key;}
      job.timer=setTimeout(async()=>{
        if(!valid())return;
        const main=r.def.qLibraryId?{qLibraryId:r.def.qLibraryId,qDef:{}}:{qDef:{qDef:formula(r)}};
        const secondary=id?{qLibraryId:id,qDef:{}}:{qDef:{qDef:studioAttr(r.def,7)}};
        const def={qDimensions:dims,qMeasures:[main,secondary],qContextSetExpression:context,qSuppressZero:false,
          qInitialDataFetch:[{qTop:0,qLeft:0,qHeight:1,qWidth:dims.length+2}]};
        if(st&&st!=="<inherited>")def.qStateName=st;
        try{
          const result=await quickRead(app,{qHyperCubeDef:def},z=>!!z.qHyperCube);
          if(!valid())return;
          const hc=result.qHyperCube,pg=hc.qDataPages&&hc.qDataPages[0],row=pg&&pg.qMatrix&&pg.qMatrix[0];
          const err=hc.qError||(hc.qMeasureInfo||[]).map(m=>m.qError).find(e=>e&&e.qErrorCode);
          if(err&&err.qErrorCode||!row||!row[dims.length+1])throw Error();
          job.main=row[dims.length];job.cell=row[dims.length+1];
          job.labels=row.slice(0,dims.length).map(c=>c.qText).join(" / ");
          job.note=(dims.length?w("Sample row · ","שורת דוגמה · ")+job.labels+" · ":"")+
            (usableText(job.cell)?w("Second value calculated by Qlik","הערך השני חושב ב־Qlik"):
            /^=?\s*\[[^\]]+\]$/.test(code)?w("No unique value. For a 0/1 flag, use Sum to total the flags or Avg for the share.","אין ערך יחיד. לדגל 0/1 בחרו Sum לסכום או Avg לשיעור."):
            w("Qlik returned no second value. Check selections and aggregation.","לא התקבל ערך שני. בדקו את הבחירות ואת פונקציית הצבירה."));
        }catch(_){
          job.note=w("Second value preview unavailable. Use ƒx to check the expression.","התצוגה המקדימה לערך השני לא זמינה. בדקו את הביטוי בעזרת ƒx.");
        }
        if(valid())updateSample();
      },380);
      return job;
    }
    function previewAttrs331(r,old,tile,job){
      const source=tile&&tile.previewAttrs,raw=source&&source.qAttrExps&&source.qAttrExps.qValues||[];
      const values=raw.map((v,i)=>old&&studioAttr(old.def,i)===studioAttr(r.def,i)&&attrLink33(old.def,i)===attrLink33(r.def,i)?v:null);
      if(job)values[7]=job.cell||null;
      return {qAttrExps:{qValues:values}};
    }
    function updateSample(compare){
      var r=rows[pos()];
      compare=compare===true&&r&&!!original[r.origin];
      var cmp=get("compare30");
      if(cmp){
        cmp.setAttribute("aria-pressed",String(!!compare));
        cmp.textContent=compare?w("Original · return to draft","מקור · חזרה לטיוטה"):w("Show original","הצגת המקור");
      }
      if(compare)r=original[r.origin];
      if(!r){get("card")._markup=null;get("card").textContent=w("Add a measure to start.","הוסיפו מדד כדי להתחיל.");return;}
      var i=r.origin,old=original[i],d=r.def.qDef||{},tile=i===null?null:tiles.find(function(t){return t.measure===i;});
      var cached=live27.get(r.key);
      var fromWizard=!compare&&!!(cached&&cached.expr===formula(r)&&cached.other===studioAttr(r.def,7));
      if(fromWizard){tile=cached.tile;old=r;}
      var fresh=!!tile&&formula(old)===formula(r),dyn=fresh&&sameStudioObject(old.def.qAttributeExpressions,r.def.qAttributeExpressions);
      var checked=samples33.get(r.key);
      var testSample=!compare&&!fresh&&checked&&checked.code===formula(r)&&!options.context33&&!cube.qDimensions.length&&!state32().dimension&&!state32().legacyDim;
      if(testSample){tile={value:cellText33(checked.cell),previewCell:checked.cell};fresh=true;}
      var t=PRESETS[options.mkpPreset]||PRESETS.classic,vc=t.value||colorOf(options.valueColor,"#144486");
      var css="background-color:"+(dyn&&tile.bg||t.bg||colorOf(options.bgColor,"#fafcff"))+";border-radius:"+safeNum(options.radius,0,40,6)+"px;"+
        (options.showBorder===false?"":"border:1px solid "+(t.border||colorOf(options.borderColor,"#cedbea"))+";")+
        visualCss(options.mkpCss)+visualCss(d.mkpMeasureCss)+(dyn?visualCss(tile.dynamicCss):"");
      var name=editableCaption(r.def)?d.qLabel||formula(r):titleOf(r,pos());
      var icon=dyn&&tile.exprIcon?tile.iconKey:staticIcon(options,d,d.mkbIcon,i);
      var fg=dyn&&tile.valueColor||vc,ic=dyn&&tile.iconColor||fg;
      if(css.includes("--mkp-symbol:"))ic="var(--mkp-symbol,"+ic+")";
      if(css.includes("--mkp-title:"))css+="--mkp-label-color:var(--mkp-title);";
      var job331=secondPreview331(r,old,compare,tile),attrs331=previewAttrs331(r,old,tile,job331);
      if(job331&&job331.main){
        tile=Object.assign({},tile,{value:cellText33(job331.main),previewCell:job331.main});
        if(job331.labels)tile.label=job331.labels;
        fresh=true;
      }
      var goal=goalData(d,fresh?tile.previewCell:null,attrs331,options,heb,r.def);if(tab==="second")tools331();
      var value=fresh?String(tile.value):"—";
      var valueHtml='<div class="mkb-valrow">'+(icon?iconSvg(icon,22,ic):"")+'<span class="mkb-value" dir="auto" style="font-size:var(--mkp-value-size,'+
        safeNum(options.valueSize,10,120,32)+'px);color:var(--mkp-value-color,'+fg+');font-weight:var(--mkp-value-weight,600)">'+esc(value)+'</span></div>';
      valueHtml=besideValue(valueHtml,goal);
      var measureName33=name,axis33=cube.qDimensions.length===1&&options.dimMode!=="trend"&&options.layoutMode!=="grouped";
      var simpleTitle335=!cube.qDimensions.length&&options.layoutMode!=="grouped"?d.mkpCaption33:"";
      var header33=axis33?(d.mkpCaption33||options.mkpDimensionCaption):"";
      var measureSize33=px33(d.mkpName33,0),primary33=axis33?px33(d.mkpDim33,0):measureSize33;
      if(axis33)name=tile&&tile.label||dimLabel32(cube.qDimensions[0]);
      var title=options.showLabel===false||simpleTitle335==="hidden"?"":'<bdi class="mkx-label" style="font-size:'+(primary33||safeNum(options.labelSize,8,60,14))+'px;color:var(--mkp-title,'+(t.label||colorOf(options.labelColor,"#385475"))+')">'+esc(name||"—")+'</bdi>';
      var visual=visual28(d.mkpVisual),content=(simpleTitle335==="above"||simpleTitle335!=="below"&&options.labelOnTop!==false)?title+valueHtml:valueHtml+title;
      if(visual){
        var themeRules=Object.assign({},parseStudio(options.mkpCss).rules,parseStudio(d.mkpMeasureCss).rules,dyn?parseStudio(tile.dynamicCss).rules:{});
        css+=surface28(visual);
        content=compose28(visual33(visual,primary33),{title:title?esc(name||"—"):"",labelSize:safeNum(options.labelSize,8,60,14),labelColor:"var(--mkp-title,"+(t.label||colorOf(options.labelColor,"#385475"))+")",
          value:value,amount:fresh?cellNumber(tile.previewCell):NaN,base:cellNumber(getAttr(attrs331,7)),goal:goal,
          size:parseInt(themeRules["font-size"],10)||safeNum(options.valueSize,10,120,32),weight:Number(themeRules["font-weight"])||700,color:"var(--mkp-value-color,"+fg+")",
          icon:icon,iconSize:safeNum(options.iconSize,8,120,24),iconColor:ic});
        
      }
      if(axis33&&options.showLabel!==false&&header33!=="hidden"){
        var isRow33=!["single","grid"].includes(options.layoutMode)&&options.showRowTitle!==false;
        var inline33=["above","below"].includes(header33),multi33=rows.length>1&&options.showMeasureSub!==false;
        if(inline33||isRow33||multi33){
          var line33='<bdi class="mkb-caption" data-name33 style="font-size:'+(measureSize33||(inline33?12:safeNum(options.labelSize,8,60,14)))+'px">'+esc(measureName33)+'</bdi>';
          content=header33==="below"?content+line33:line33+content;
        }
      }
      var markup='<div class="mkb-tile" style="'+esc(css)+'">'+content+bandHtml(bandInfo(d,fresh?tile.previewCell:null,heb))+goalHtml(goal,heb)+'</div>';
      var show29=(options.layoutMode==="grouped"&&cube.qDimensions.length<2)||(cube.qDimensions.length===2&&tile&&tile.slot29!==undefined);
      if(show29){
        var two=cube.qDimensions.length===2,shown29=[];
        var example31=tile&&tile.slot29!==undefined?tile:tiles.find(z=>z.slot29!==undefined)||{company29:""};
        var matching=tiles.filter(function(z){return z.elem===example31.elem&&z.company29===example31.company29;});
        function draftCell29(row,stored,order){
          if(!row)return;
          if(!stored){
            if(row.origin!==null)return;
            stored={meta:{},measure:"draft"+order,label:row.name||"#"+(order+1),detailName:row.name||"KPI",value:"—"};
          }
          var prior=original[row.origin],def=row.def.qDef||{},ok=prior&&formula(prior)===formula(row);
          var c=ok?stored.previewCell:null,attrs=ok&&sameStudioObject(prior.def.qAttributeExpressions,row.def.qAttributeExpressions)?stored.previewAttrs:null;
          if(row===r&&(!two||stored===example31)){
            attrs=attrs331;
            if(job331&&job331.main){c=job331.main;ok=true;stored=Object.assign({},stored,{value:cellText33(c)});}
          }
          var x=Object.assign({},stored,{measure:stored.measure,row30:order,slot29:two?stored.slot29:order,value:ok?stored.value:"—",
            name33:px33(def.mkpName33,0),dim33:px33(def.mkpDim33,0),label:two?stored.label:def.qLabel||stored.label,css:visualCss(def.mkpMeasureCss)+visualCss(attrs?stored.dynamicCss:""),
            amount:cellNumber(c),base:cellNumber(getAttr(attrs,7)),visual:visual28(def.mkpVisual),bar29:def.mkpBarColor29,group31:name31(def.mkpGroup31),
            goal:goalData(def,c,attrs,options,heb,row.def),band:bandInfo(def,c,heb)});
          x.target29=x.goal.mode==="off"?NaN:def.mkpGoalSource==="fixed"?fixedGoal(def.mkpFixedGoal):cellNumber(getAttr(attrs,10));
          shown29.push(x);
        }
        if(two)matching.filter(function(x){return x.measure===i;}).forEach(function(x){draftCell29(r,x,i);});
        else (compare?original:rows).forEach(function(x,j){draftCell29(x,matching.find(function(m){return m.measure===x.origin;}),j);});
        if(shown29.length)markup='<div dir="'+(options.direction==="rtl"?"rtl":"ltr")+'">'+groupedMarkup29({
          props:options,groups:[{title:example31.company29+(two&&(compare?original:rows).length>1?" · "+name:""),tiles:shown29}],all:[],heb:heb,
          dims:cube.qDimensions.length,css:visualCss(options.mkpCss),gap:6,bg:t.bg||colorOf(options.bgColor,"#fafcff"),
          border:options.showBorder!==false,bc:t.border||colorOf(options.borderColor,"#cedbea"),vc:vc,
          lc:t.label||colorOf(options.labelColor,"#385475"),size:safeNum(options.valueSize,10,120,32),label:safeNum(options.labelSize,8,60,14),
          scaleSource:tiles})+'</div>';
      }
      var card=get("card");
      if(card._markup!==markup){card.innerHTML=markup;card._markup=markup;}
      if(visual||show29)fit28(card);drawScreens28();
      var tip=get("tipnote");
      tip.hidden=!(d.mkbTooltip&&currentTip()!=="off");
      tip.textContent=tip.hidden?"":d.mkbTooltip;
      get("sampleinfo").textContent=job331?job331.note:testSample?w("Last ƒx test · current draft, selections at test time.","בדיקת ƒx אחרונה · טיוטה לפי הבחירות בזמן הבדיקה."):(options.layoutMode==="grouped"||cube.qDimensions.length===2)?w("Sample from the saved data. Grouped mode sets positions automatically. Formulas update after saving.","דוגמה מנתונים שמורים. בכרטיס משולב המיקום אוטומטי. הביטויים יתעדכנו לאחר השמירה."):fromWizard?w("Assistant preview · selection total when added.","תצוגת האשף · סך הבחירה בזמן ההוספה."):!fresh?w("Use ƒx → Test in Qlik or save to calculate this draft.","לתצוגה מקדימה בחרו ƒx ← בדיקה ב־Qlik או שמרו."):
        !dyn?w("Last value. New expressions run after saving.","ערך אחרון. הביטויים החדשים יחושבו לאחר השמירה."):
        w("First available card when opened. Expressions may override styles.","הכרטיס הראשון בעת הפתיחה. ביטויים עשויים לגבור על העיצוב.");
    }
    var help={
      filters33:w("Object filters apply to all measures.","סינון לכל המדדים באובייקט"),groups:w("Assign measures to cards.","שיוך מדדים לכרטיסים"),dimensions:w("Saved alternatives for this object.","חלופות לממד באובייקט"),imports:w("Imported measures enter the draft.","מדדים מיובאים יתווספו לטיוטה"),advanced:w("Check object data and client IDs.","בדיקת נתוני האובייקט ומזהים"),
      measures:w("Select a row to edit its card. Checkboxes are for bulk actions. Right-click a name or use ⋯ for shortcuts.","בחרו שם כדי לערוך את הכרטיס. תיבות הסימון משמשות לפעולות מרובות. לחיצה ימנית או ⋯ פותחת קיצורי דרך."),
      style:w("These settings override the object defaults for this card. Advanced mode exposes the supported CSS declarations.","העיצוב חל על הכרטיס הזה בלבד. במצב מתקדם אפשר לערוך את הצהרות ה־CSS הנתמכות."),
      icons:w("Search by name or topic. An icon expression takes precedence over the fixed icon.","חפשו לפי שם או נושא. ביטוי לסמל מקבל עדיפות על הסמל הקבוע."),
      tips:w("The display mode affects every card. Text and extra expressions belong to this measure. Use the details panel for extra fields.","מצב התצוגה חל על כל הכרטיסים. הטקסט והביטויים שייכים למדד הנוכחי. שדות נוספים מוצגים בחלונית המידע."),
      second:w("The second value belongs to the selected measure. It uses the same dimensions and filters.","הערך השני שייך למדד הנבחר ומשתמש באותם ממדים ומסננים."),
      goal:w("Value ÷ target measures progress. Rate formats both values as fractions. The direction only sets the status.","אחוז מהיעד מציג ערך חלקי יעד. כיוון השיפור קובע אם היעד הושג."),
      rules:w("An explicit zero hides the card in analysis. Blank keeps it visible. The expression is evaluated by Qlik after saving.","תוצאה של 0 מסתירה את הכרטיס במצב ניתוח. שדה ריק משאיר אותו גלוי. החישוב מתבצע ב־Qlik אחרי השמירה.")
    };
    var fieldNames={mkpName33:w("Measure name size","גודל שם המדד"),mkpDim33:w("Dimension value size","גודל ערך הממד"),mkpCaption33:w("Measure name position","מיקום שם המדד"),mkpGroup31:w("Group name","שם קבוצה"),mkpBarColor29:w("Bar color · optional hex","צבע הפס · לא חובה"),mkpVisual:w("Visual layout","פריסה חזותית"),mkpNearPct:w("Near-target tolerance (%)","טווח קרבה ליעד (%)"),mkpBandMode:w("Status direction","כיוון המדד"),
      mkpBandLow:w("Lower cutoff","סף תחתון"),mkpBandHigh:w("Upper cutoff","סף עליון"),mkpBandBad:w("Alert label","תווית אזהרה"),
      mkpBandMid:w("Watch label","תווית מעקב"),mkpBandGood:w("Good label","תווית תקינה"),mkpTipTrend:w("Show trend in details","הצגת מגמה בחלונית המידע"),
      mkpMeasureCss:w("Design","עיצוב"),mkpCatalogIcon:w("Icon","סמל"),mkbTooltip:w("Explanation shown to viewers","הסבר למשתמשים"),mkpDetailsSheet:w("Sheet ID","מזהה גיליון"),
      mkpGoalMode:w("Target display","תצוגת יעד"),mkpGoalSource:w("Target source","מקור היעד"),mkpGoalLabel:w("Target label","תווית היעד"),
      mkpFixedGoal:w("Fixed target","יעד קבוע"),mkpGoalDirection:w("Better direction","כיוון השיפור"),mkpFixedFormat:w("Format","תבנית"),
      mkpCompareMode:w("Second value position","מיקום הערך השני"),mkpRelativeDelta:w("Relative difference","הפרש יחסי"),mkbSparkline:w("Trend line","קו מגמה"),
      mkpBenchLabel:w("Second value label","תווית לערך השני"),mkpDetailLabel1:w("First label","תווית ראשונה"),mkpDetailLabel2:w("Second label","תווית שנייה"),
      a0:w("Value color","צבע הערך"),a1:w("Icon expression","ביטוי לסמל"),a2:w("Icon color","צבע הסמל"),a3:w("Background","רקע"),
      a4:w("Dynamic CSS","עיצוב דינמי"),a5:w("Note expression","ביטוי להערה"),a6:w("Show condition","תנאי להצגה"),a7:w("Expression for the second value","ביטוי לערך השני"),
      a8:w("First expression","ביטוי ראשון"),a9:w("Second expression","ביטוי שני"),a10:w("Target expression","ביטוי ליעד"),tip:w("Tooltip mode · all cards","מצב מידע נוסף · כל הכרטיסים")};
    function changedFields(r,before){
      return Object.keys(fieldNames).filter(function(k){
        if(k==="tip")return false;
        if(attrIndex(k)>=0&&attrLink33(r.def,attrIndex(k))!==attrLink33(before&&before.def,attrIndex(k)))return true;
        return readField(r,k)!==(before?readField(before,k):undefined)&&!!(before||readField(r,k));
      });
    }
    function reviewFields(r,before){
      return changedFields(r,before).map(function(k){
        var now=readField(r,k),prev=before&&readField(before,k);
        if(attrIndex(k)>=0){now=attrLink33(r.def,attrIndex(k))||now;prev=attrLink33(before&&before.def,attrIndex(k))||prev;}
        function show(x){
          if(k==="mkpVisual"){
            var v=visual28(x);if(!v)return w("Object layout","פריסת האובייקט");
            return words28.map(function(label,i){
              var part=v[PARTS28[i]]||{};
              return label+" #"+(v.pos[i]+1)+" "+[part.size?part.size+"px":"",part.color,part.weight,part.source&&part.source!=="off"?part.source+" ≥ "+(part.limit||0):"",part.low,part.high].filter(Boolean).join(" ");
            }).join(" · ")+" · "+[v.paint,v.from,v.to,v.angle,v.opacity,v.gravity,v.gap,v.fit===false?"1:1":"auto"].filter(function(y){return y!=null;}).join(" ");
          }
          if(x===0)return "0";return typeof x==="boolean"?(x?w("Yes","כן"):w("No","לא")):x||"—";}
        return '<div class="mkx-diff"><b>'+esc(fieldNames[k])+'</b>'+(before?'<del dir="auto">'+esc(show(prev))+'</del>':'')+
          '<code dir="auto">'+esc(show(now))+'</code></div>';
      }).join("");
    }
    function updateScope(){
      options=Object.assign({},originalOptions32,state32());
      get("dock32").hidden=tab!=="imports";
      get("dock32").toggleAttribute&&get("dock32").toggleAttribute("inert",busy||done);
      work.setAttribute("data-tab32",tab);
      var s=get("scope"),items=rows.map(function(r,i){
        var name=editableCaption(r.def)?r.def.qDef.qLabel||w("Automatic name","שם אוטומטי"):titleOf(r,i);
        return '<option value="'+r.key+'">'+(i+1)+' · '+esc(String(name||"—").slice(0,95))+'</option>';
      }).join("");
      if(s._items!==items){s.innerHTML=items;s._items=items;}
      if(rows[pos()]){activeKey=rows[pos()].key;s.value=String(activeKey);}
      s.disabled=busy||done||!rows.length;
      if(busy||done)get("fields").setAttribute("inert","");else get("fields").removeAttribute("inert");
      get("settings27").disabled=busy||done||!rows.length;
      get("newkpi").disabled=busy||done;
      get("simple").setAttribute("aria-pressed",String(!advanced));
      get("expert").setAttribute("aria-pressed",String(advanced));
      work.querySelectorAll("[data-page]").forEach(function(b){
        b.setAttribute("aria-pressed",String(b.dataset.page===tab));
        b.disabled=!rows.length&&!["measures","imports","advanced","dimensions","filters33"].includes(b.dataset.page);
      });
      work.querySelectorAll("[data-slot]").forEach(function(el){el.setAttribute("data-current",String(+el.dataset.slot===pos()));});
      get("bulk").hidden=tab!=="measures";get("fields").hidden=tab==="measures";
      get("help").textContent=help[tab];
      work.querySelectorAll("[data-extra]").forEach(function(x){x.hidden=!advanced;});
      get("help").setAttribute("title",help[tab]);
      work.querySelectorAll("[data-page]").forEach(function(b){b.title=help[b.dataset.page];});
      updateWidth();updateSample();sync30();
    }
    function writeFields(values,typing){
      if(!allowed())return;
      var i=pos(),r=rows[i];if(!r)return;
      var entry=Object.assign({},r.def),d=Object.assign({},entry.qDef),changedAny=false;
      Object.keys(values).forEach(function(k){
        var v=values[k],a=attrIndex(k);
        if(v===readField(r,k)&&!(a>=0&&attrLink33(r.def,a)))return;
        if(a>=0)putAttr(entry,a,v);
        else if(Object.prototype.hasOwnProperty.call(studioFields,k)){d[k]=v;entry.qDef=d;}
        else return;
        changedAny=true;
      });
      if(!changedAny)return;
      var next=rows.slice();next[i]=Object.assign({},r,{def:entry});commit(next,typing?typing+"-"+r.key:null);
    }
    function cssError(){
      var e=get("csswarning");if(!e)return;
      var issues=parseStudio(readField(rows[pos()],"mkpMeasureCss")).problems;
      e.textContent=issues.length?w("Unsupported CSS · ","עיצוב לא נתמך · ")+issues.join(", "):"";
      e.hidden=!issues.length;
      work.querySelectorAll("[data-css-control]").forEach(function(el){el.disabled=!!issues.length;});
      work.querySelectorAll("[data-fx]").forEach(function(el){el.disabled=!!issues.length;});
    }
    function iconResults(){
      var list=get("pictos");if(!list)return;
      var matches=searchIcons(iconQuery,topic32),limit=30,count=Math.max(1,Math.ceil(matches.length/limit));
      iconPage=Math.min(count-1,Math.max(0,iconPage));
      var selected=(globalIcon32?options.mkpCatalogIcon:readField(rows[pos()],"mkpCatalogIcon"))||"";
      list.innerHTML=matches.slice(iconPage*limit,iconPage*limit+limit).map(function(ic){
        return '<button type="button" data-symbol="'+esc(ic.key)+'" aria-pressed="'+(ic.key===selected)+'" title="'+esc(ic.id)+'" aria-label="'+esc(ic.id)+'">'+iconSvg(ic.key,21,"currentColor")+'</button>';
      }).join("");
      get("iconcount").textContent=matches.length?w("Results ","תוצאות ")+matches.length+" · "+(iconPage+1)+w(" of "," מתוך ")+count:w("No matches","לא נמצאו סמלים");
      get("previcons").disabled=!iconPage;get("nexticons").disabled=iconPage+1>=count;
      get("chosenicon").textContent=selected===""?w("Default","ברירת מחדל"):selected==="none"?w("None","ללא"):selected.replace(/^lucide:/,"");
    }
    var yearFields=new Map();
    function yearEditor(r){
      if(r.def.qLibraryId||!priorYearFormula(formula(r),"__CalendarYear")){
        return '<p>'+w("For a master or complex measure, enter the second expression above. The original stays intact.","למדד מאסטר או לביטוי מורכב יש להזין ביטוי השוואה ידני. המדד המקורי יישמר.")+'</p>';
      }
      return '<details class="mkp-fx" data-w-yearpanel><summary>'+w("Build a previous-year comparison","בניית השוואה לשנה קודמת")+'</summary>'+
        '<p>'+w("Use one selected numeric year. Other filters stay in effect and may exclude last year. Check date filters.","יש לבחור שנה מספרית אחת. מסננים אחרים נשארים פעילים ועלולים להחריג את השנה הקודמת. בדקו מסנני תאריכים.")+'</p>'+
        '<label class="mkx-field">'+w("Year field in this app","שדה השנה ביישום")+'<input data-w-yearfield maxlength="122" dir="auto" placeholder="'+w("Year","שנה")+'" value="'+esc(yearFields.get(r.key)||"")+'"></label>'+
        '<pre data-w-yearcode dir="ltr"></pre><div class="mkp-warn" data-w-yearwarn role="status"></div>'+
        btn("yearapply",w("Use this comparison","החלת ההשוואה"),true)+'</details>';
    }
    function syncYear(){
      var f=get("yearfield");if(!f||tab!=="second")return;
      var r=rows[pos()],code=priorYearFormula(formula(r),f.value);
      yearFields.set(r.key,f.value);get("yearcode").textContent=code;
      get("yearapply").disabled=!code;
      get("yearwarn").textContent=!code?(f.value?w("Check the year field name.","בדקו את שם שדה השנה."):""):
        readField(r,"a7")&&readField(r,"a7")!==code?w("Replaces the comparison in the draft.","ביטוי ההשוואה בטיוטה יוחלף."):"";
    }
    function bandEditor(r,select,text){
      var higher=readField(r,"mkpBandMode")!=="lower";
      var html=select("mkpBandMode",[w("Off","כבוי"),w("Higher is better","גבוה עדיף"),w("Lower is better","נמוך עדיף")]);
      if(!["higher","lower"].includes(readField(r,"mkpBandMode")))return html;
      var keys=["mkpBandBad","mkpBandMid","mkpBandGood"],colors=["#c53755","#d69423","#168069"],
          defaults=heb?["דורש טיפול","במעקב","תקין"]:["Action needed","Watch","On track"];
      return html+'<p>'+w("Use the raw numeric value. Enter 0.8 for 80%.","השתמשו בערך המספרי. עבור 80% הזינו 0.8.")+'</p>'+
        '<div class="mkp-pair">'+text("mkpBandLow","input","70")+text("mkpBandHigh","input","90")+'</div>'+
        '<div class="mkp-warn" role="status" data-w-bandwarn></div>'+guideHint(w("Optional labels. Leave them blank for the suggested text. x is the KPI value.","שמות התגים לבחירתכם. השאירו ריק לשמות המוצעים. x הוא ערך המדד."))+'<div class="mkp-steps">'+[0,1,2].map(function(i){
          var n=higher?i:2-i;
          return '<label class="mkp-step" style="--strip:'+colors[n]+'"><bdi data-w-tier'+i+' dir="ltr"></bdi>'+
            '<input type="text" dir="auto" data-setting="'+keys[n]+'" aria-label="'+fieldNames[keys[n]]+'" placeholder="'+defaults[n]+'" maxlength="45"></label>';
        }).join("")+'</div>';
    }
    function syncBands(){
      if(tab!=="rules"||!get("bandwarn"))return;
      var d=rows[pos()].def.qDef||{},a=fixedGoal(d.mkpBandLow),b=fixedGoal(d.mkpBandHigh);
      get("bandwarn").textContent=bandIssue(d);
      var low=Number.isFinite(a)?a:"A",high=Number.isFinite(b)?b:"B";
      get("tier0").textContent="x < "+low;
      get("tier1").textContent=low+" ≤ x < "+high;
      get("tier2").textContent="x ≥ "+high;
    }
    function bandIssue(d){
      if(!["higher","lower"].includes(d.mkpBandMode))return "";
      if(ambiguous29(d.mkpBandLow)||ambiguous29(d.mkpBandHigh))return goalHint29(heb);
      var a=fixedGoal(d.mkpBandLow),b=fixedGoal(d.mkpBandHigh);
      return Number.isFinite(a)&&Number.isFinite(b)&&a<b?"":w("Enter two numbers. The lower cutoff must be smaller.","יש להזין שני מספרים. הסף התחתון חייב להיות קטן מהסף העליון.");
    }
    function metricEvents(fields){
      fields.addEventListener("input",function(e){
        if(!allowed())return;
        if(e.target===get("yearfield")||e.target.dataset.setting==="a7")syncYear();
        if(/^mkpBand/.test(e.target.dataset.setting||""))syncBands();
      });
      fields.addEventListener("click",function(e){
        if(!allowed()||!get("yearapply")||e.target.closest("button")!==get("yearapply"))return;
        var r=rows[pos()],code=priorYearFormula(formula(r),get("yearfield").value);
        if(!code||r.def.qLibraryId)return;
        writeFields({a7:code,mkpCompareMode:readField(r,"mkpCompareMode")==="beside"?"beside":"on",mkpRelativeDelta:true,mkpBenchLabel:w("Previous year","שנה קודמת")});
        renderFields();say(w("Previous year added to the draft.","השוואה לשנה קודמת נוספה לטיוטה."));
      });
    }
    var linkScope="card",linkStates=new WeakMap(),sourceLinks=expected.props||{};
    var linkStart={mkpDetailsSheet:sourceLinks.mkpDetailsSheet||"",mkpDetailsSheetLabel:sourceLinks.mkpDetailsSheetLabel||""};
    function links(){return linkStates.get(rows)||linkStart;}
    function differentLink(){return !sameStudioObject(links(),linkStart);}
    function destId(){return linkScope==="object"?links().mkpDetailsSheet:readField(rows[pos()],"mkpDetailsSheet")||"";}
    function changeLink(k,v,typing){
      if(!allowed()||links()[k]===v)return;
      var next=rows.slice(),l=Object.assign({},links());l[k]=v;linkStates.set(next,l);
      commit(next,typing?"object-"+k:null);
    }
    function reviewLink(){
      if(!differentLink())return "";
      return '<div><strong>'+w("Navigation button · whole object","כפתור ניווט · לכל האובייקט")+'</strong>'+
        ["mkpDetailsSheet","mkpDetailsSheetLabel"].map(function(k){
          return links()[k]===linkStart[k]?"":'<div class="mkx-diff"><b>'+(k==="mkpDetailsSheet"?w("Sheet","גיליון"):w("Button text","טקסט הכפתור"))+'</b><del>'+esc(linkStart[k]||"—")+'</del><code>'+esc(links()[k]||"—")+'</code></div>';
        }).join("")+'</div>';
    }
    function linkChooser(){
      var obj=linkScope==="object";
      return '<div class="mkh-area"><button type="button" data-linkscope="card" aria-pressed="'+(!obj)+'">'+w("This measure ↗","למדד הזה ↗")+'</button>'+
        '<button type="button" data-linkscope="object" aria-pressed="'+obj+'">'+w("Whole object","לכל האובייקט")+'</button></div>'+
        (obj?guideHint(w("Adds one button above all cards. Choose a sheet in this app. Leave blank to hide the button.","יוצר כפתור אחד מעל כל הכרטיסים. בחרו גיליון מהיישום הזה. ללא גיליון הכפתור לא יוצג.")):
        guideHint(w("Adds an arrow to this measure only. Choose a sheet in this app. No link means no arrow.","מוסיף חץ למדד הנוכחי בלבד. בחרו גיליון ביישום הזה. ללא קישור לא יופיע חץ.")));
    }
    function linkCaption(){
      if(linkScope!=="object")return "";
      return '<label class="mkx-field">'+w("Button text","טקסט הכפתור")+'<span class="mkh-type">'+w("Optional","לא חובה")+'</span>'+
        '<input type="text" data-w-linkcaption dir="auto" maxlength="120" value="'+esc(links().mkpDetailsSheetLabel)+'" placeholder="'+w("Detail sheet","גיליון פירוט")+'"></label>'+
        guideHint(w("Example · View orders. Blank uses Detail sheet.","לדוגמה, פירוט הזמנות. אם ריק יוצג ״גיליון פירוט״."));
    }
    function linkMode(next){
      if(!allowed()||!rows.length)return;
      linkScope=next;goPage("rules");
      if(get("loadtargets")&&get("loadtargets").scrollIntoView)get("loadtargets").scrollIntoView({block:"center"});
    }
    var fieldGuide={
      mkpFixedGoal:[w("Number required","מספר חובה"),w("Enter a number without units or thousands separators. For a rate of 80% enter 0.8 and choose Rate.","הזינו מספר ללא יחידות או מפריד אלפים. ל־80% הזינו 0.8 ובחרו יעד בשיעור."),"100"],
      a10:[w("Expression required","ביטוי חובה"),w("Return one numeric target. For a constant, switch to Number. Replace Target with your field.","הביטוי צריך להחזיר יעד מספרי. ליעד קבוע בחרו מספר. החליפו את Target בשם שדה מהיישום."),"Sum([Target])"],
      mkpGoalLabel:[w("Optional text","טקסט רשות"),w("Name next to the target. Leave empty for Target.","השם שיופיע ליד המספר. אם ריק, יוצג ״יעד״."),w("Monthly target","יעד חודשי")],
      mkpBenchLabel:[w("Optional text","טקסט רשות"),w("Short name under the second number or next to the comparison.","תווית קצרה מתחת למספר השני או ליד ערך ההשוואה."),w("Last month","חודש קודם")],
      a7:[w("Qlik expression","ביטוי Qlik"),w("Enter the second number or its expression. Leave blank to hide it.","הזינו את הביטוי לערך השני. אם ריק, לא יוצג ערך נוסף."),"Num(Sum([Answered])/Count([CallID]), '0%')"],
      a6:[w("Optional expression","ביטוי רשות"),w("Blank always shows the card. Zero hides it in analysis. This example requires a selection in Year. Replace Year with your field.","ריק מציג תמיד. אפס מסתיר את הכרטיס במצב ניתוח. הדוגמה מציגה רק אחרי בחירה בשדה Year. החליפו אותו בשדה שלכם."),"=GetSelectedCount([Year]) > 0"],
      a0:[w("Optional expression","ביטוי רשות"),w("Return a color for the value. Blank keeps the existing color. A CSS value color can override it.","החזירו צבע לערך. ריק משאיר את הצבע הקיים. צבע שהוגדר ב־CSS עשוי לגבור עליו."),"If(GetSelectedCount([Year])>0, '#087764', '#355471')"],
      a1:[w("Optional expression","ביטוי רשות"),w("Return an icon key in quotes. Blank keeps the selected icon.","החזירו שם סמל במירכאות. ריק משאיר את הסמל הקבוע."),"'lucide:house'"],
      a2:[w("Optional expression","ביטוי רשות"),w("Return a color for the icon. Blank keeps the default.","החזירו צבע לסמל. ריק משאיר את ברירת המחדל."),"RGB(15,110,95)"],
      a3:[w("Optional expression","ביטוי רשות"),w("Return the card background color. Blank keeps the current style. CSS can override it.","החזירו צבע רקע. ריק משאיר את העיצוב הקיים. CSS עשוי לגבור עליו."),"'#e2f6f0'"],
      a4:[w("Optional expression","ביטוי רשות"),w("Return CSS declarations as text in quotes. For a fixed style, use the CSS editor above.","החזירו הוראות CSS כטקסט במירכאות. לעיצוב קבוע השתמשו בעורך למעלה."),"'color:#07594f; font-size:28px;'"],
      mkbTooltip:[w("Optional text","טקסט רשות"),w("Explain what is counted. No formula is needed. Leave blank for no fixed note.","כתבו במילים מה נספר. אין צורך בנוסחה. השאירו ריק ללא הערה קבועה."),w("Cancelled reports are excluded.","הספירה אינה כוללת דיווחים שבוטלו.")],
      a5:[w("Optional expression","ביטוי רשות"),w("Extra text calculated by Qlik. Blank adds no calculated note.","טקסט נוסף שמחושב ב־Qlik. אם ריק, לא תתווסף הערה מחושבת."),"Date(Today(),'DD/MM/YYYY')"],
      a8:[w("Optional expression","ביטוי רשות"),w("First extra value in the details panel. Blank hides the row.","ערך נוסף בחלונית הפרטים. אם ריק, השורה מוסתרת."),"Count(DISTINCT [Customer])"],
      a9:[w("Optional expression","ביטוי רשות"),w("Second extra value in the details panel. Blank hides the row.","ערך שני בחלונית הפרטים. אם ריק, השורה מוסתרת."),"Sum([Sales])"],
      mkpDetailLabel1:[w("Optional text","טקסט רשות"),w("Caption for the first extra value. Defaults to Detail 1.","כותרת לערך הנוסף הראשון. ברירת המחדל היא ״פרט 1״."),w("Customers","לקוחות")],
      mkpDetailLabel2:[w("Optional text","טקסט רשות"),w("Caption for the second extra value. Defaults to Detail 2.","כותרת לערך הנוסף השני. ברירת המחדל היא ״פרט 2״."),w("Sales","מכירות")],
      mkpBandLow:[w("Number required","מספר חובה"),w("First boundary. Must be lower than the next one.","הגבול הראשון. חייב להיות קטן מהסף העליון."),"70"],
      mkpBandHigh:[w("Number required","מספר חובה"),w("The last range starts at this number.","ממספר זה מתחיל הטווח האחרון."),"90"]
    };
    function guideHint(value){return '<span class="mkh-hint">'+esc(value)+'</span>';}
    function guideLabel(k){
      var g=fieldGuide[k];return !g?"":'<span class="mkh-type'+(["a10","mkpFixedGoal","mkpBandLow","mkpBandHigh"].includes(k)?" mkh-req":"")+'">'+g[0]+'</span>';
    }
    function guidance(k){
      var g=fieldGuide[k];if(!g)return "";
      var demo=/^a\d+$/.test(k);
      return guideHint(g[1])+(demo?'<div class="mkh-example"><code dir="ltr">'+esc(g[2])+'</code><button type="button" class="mkb-edit" data-fill="'+k+'">'+w("Insert example","הכנסת דוגמה")+'</button></div>':"")+
        '<div class="mkp-warn" role="status" data-notice="'+k+'"></div>';
    }
    function sheetMenu(r){
      var existing=readField(r,"mkpDetailsSheet")||"";
      return '<div class="mkh-dest"><div class="mkx-line"><strong>'+w("Open a sheet ↗","פתיחת גיליון ↗")+'</strong><span class="mkh-type">'+w("Optional","לא חובה")+'</span></div>'+
        linkChooser()+
        '<div class="mkh-actions">'+btn("loadtargets",w("Choose by name","בחירה לפי שם"),true)+btn("cleartarget",w("Remove link","הסרת קישור"))+'</div>'+
        '<div data-w-targetlist hidden><label class="mkx-field">'+w("Find a sheet","חיפוש גיליון")+'<input type="search" dir="auto" data-w-sheetquery placeholder="'+w("Type part of the name","הקלידו חלק מהשם")+'"></label><div data-w-sheetrows></div></div>'+
        '<div class="mkh-note" role="status" data-w-picked></div>'+linkCaption()+'<details class="mkh-manual" data-w-manual><summary>'+w("Paste a link or enter an ID","הדבקת קישור או הזנת מזהה")+'</summary>'+
        '<label class="mkx-field">'+fieldNames.mkpDetailsSheet+'<input type="text" dir="ltr" '+(linkScope==="object"?'data-w-objectid value="'+esc(destId())+'"':'data-setting="mkpDetailsSheet"')+' maxlength="128" placeholder="AbC123"></label>'+
        guideHint(w("In the sheet URL copy the part after /sheet/ and before the next slash. You can also paste a full Qlik sheet URL here.","בכתובת הגיליון העתיקו את החלק שבין ‎/sheet/‎ ללוכסן הבא. אפשר להדביק כאן גם כתובת מלאה של גיליון Qlik."))+
        '<code dir="ltr">…/sheet/<b>AbC123</b>/state/analysis</code></details></div>';
    }
    var destinations=null,pendingTargets=null;
    function pickedSheet(){
      if(!get("picked"))return;
      var id=String(destId()).trim(),match=(destinations||[]).find(function(x){return x.id===id;});
      get("cleartarget").disabled=!id;
      get("picked").textContent=!id?w("No sheet linked","אין גיליון מקושר"):!safeSheetId(id)?w("Invalid ID. Choose a sheet by name.","מזהה לא תקין. בחרו גיליון לפי שם."):
        match?w("Linked sheet · ","גיליון מקושר · ")+match.name+" · "+id:w("Sheet ID · ","מזהה גיליון · ")+id+w(" · unverified"," · טרם נבדק");
    }
    function filterSheets(){
      var query=get("sheetquery").value.trim().toLowerCase();
      var matches=(destinations||[]).filter(function(x){return (x.name+" "+x.id).toLowerCase().includes(query);});
      get("sheetrows").innerHTML=matches.slice(0,60).map(function(x){
        return '<button type="button" data-destination="'+esc(x.id)+'"><bdi>'+esc(x.name)+'</bdi><small dir="ltr">'+esc(x.id)+'</small></button>';
      }).join("")+(matches.length>60?guideHint(w("Refine your search to see more.","צמצמו את החיפוש להצגת תוצאות נוספות.")):!matches.length?guideHint(w("No matching sheet. Try the ID.","לא נמצא גיליון מתאים. נסו להזין מזהה.")):"");
    }
    function loadTargets(){
      var button=get("loadtargets");
      if(!get("targetlist").hidden){get("targetlist").hidden=true;return;}
      if(!app||typeof app.getAppObjectList!=="function"||typeof app.destroySessionObject!=="function"){fallback();return;}
      function here(){return allowed()&&tab==="rules"&&get("loadtargets")===button;}
      function fallback(){
        if(!here())return;
        get("manual").open=true;get("picked").textContent=w("Sheet list unavailable. Paste the ID or link below.","הרשימה אינה זמינה. הדביקו מזהה או קישור למטה.");
      }
      button.disabled=true;get("picked").textContent=w("Loading sheets…","טוען גיליונות…");
      if(!pendingTargets)pendingTargets=readSheetList(app).then(function(items){
        pendingTargets=null;
        return items.map(function(x){return {id:objectKey(x),name:String(x.qMeta&&x.qMeta.title||x.qData&&x.qData.title||objectKey(x)).slice(0,200)};}).sort(function(a,b){return a.name.localeCompare(b.name);});
      },function(e){pendingTargets=null;throw e;});
      pendingTargets.then(function(list){
        if(!here())return;
        button.disabled=false;destinations=list;
        if(!list.length){fallback();return;}
        get("targetlist").hidden=false;filterSheets();pickedSheet();get("sheetquery").focus();
      }).catch(function(){if(here()){button.disabled=false;fallback();}});
    }
    function setTarget(id){
      if(linkScope==="object"){changeLink("mkpDetailsSheet",id);get("objectid").value=id;}
      else{writeFields({mkpDetailsSheet:id});get("fields").querySelector('[data-setting="mkpDetailsSheet"]').value=id;}
      get("targetlist").hidden=true;get("manual").open=false;pickedSheet();get("loadtargets").focus();
    }
    function refreshGuide(fields){
      fields.querySelectorAll("[data-fill]").forEach(function(b){
        var key=b.dataset.fill,x=fields.querySelector('[data-setting="'+key+'"]');
        b.disabled=!!(x&&x.value.trim());
        b.title=b.disabled?w("Clear the field to insert the example.","רוקנו את השדה כדי להכניס דוגמה."):"";
      });
      if(tab==="rules")pickedSheet();
      ["mkpFixedGoal","a10"].forEach(function(k){
        var warn=fields.querySelector('[data-notice="'+k+'"]');if(!warn)return;
        var value=readField(rows[pos()],k)||"";
        warn.textContent=k==="mkpFixedGoal"&&ambiguous29(value)?goalHint29(heb):k==="mkpFixedGoal"&&!Number.isFinite(fixedGoal(value))?w("Enter a number, e.g. 100.","הזינו מספר, למשל 100."):
        k==="a10"&&!value.trim()?w("Optional. Leave blank to hide the target.","לא חובה. השאירו ריק כדי להסתיר את היעד."):"";
      });
    }
    function guideEvents(fields){
      fields.addEventListener("input",function(e){
        if(!allowed())return;
        if(e.target===get("objectid")){changeLink("mkpDetailsSheet",e.target.value.trim(),true);pickedSheet();return;}
        if(e.target===get("linkcaption")){changeLink("mkpDetailsSheetLabel",e.target.value,true);return;}
        if(e.target===get("sheetquery")){filterSheets();return;}
        if(e.target.dataset.setting)refreshGuide(fields);
      });
      fields.addEventListener("paste",function(e){
        if(!allowed()||(e.target.dataset.setting!=="mkpDetailsSheet"&&e.target!==get("objectid"))||!e.clipboardData)return;
        var value=e.clipboardData.getData("text/plain").trim(),found=/\/sheet\/([a-z0-9_-]{1,128})(?:[/?#]|$)/i.exec(value);
        if(!found||!/^https?:\/\//i.test(value))return;
        e.preventDefault();setTarget(found[1]);
      });
      fields.addEventListener("click",function(e){
        var b=e.target.closest("button");if(!b||!allowed()||b.disabled)return;
        if(b.dataset.linkscope==="object"||b.dataset.linkscope==="card"){linkMode(b.dataset.linkscope);return;}
        if(b===get("loadtargets")){loadTargets();return;}
        if(b===get("cleartarget")){setTarget("");return;}
        if(b.dataset.destination&&destinations&&destinations.some(function(x){return x.id===b.dataset.destination;})){setTarget(b.dataset.destination);return;}
        var k=b.dataset.fill;
        if(!k||!Object.prototype.hasOwnProperty.call(fieldGuide,k))return;
        var input=fields.querySelector('[data-setting="'+k+'"]');if(!input||input.value.trim())return;
        input.value=fieldGuide[k][2];input.dispatchEvent(new Event("input",{bubbles:true}));input.focus();
        say(w("Example in draft. Check field names before saving.","הדוגמה נוספה לטיוטה. בדקו את שמות השדות לפני השמירה."));
      });
    }
    function renderFields(){
      ioSeq++;hideCompletion();var r=rows[pos()],el=get("fields");
      if(["groups","dimensions","advanced","imports","filters33"].includes(tab)){el.innerHTML=pages32();picker331=tab==="filters33"?mount331():null;return;}
      if(!r||tab==="measures"){el.textContent="";return;}
      function text(k,kind,placeholder){
        var exp=attrIndex(k)>=0||k==="mkpMeasureCss",v=readField(r,k),id=' data-setting="'+k+'"';
        var max=exp?(k==="mkpMeasureCss"?1500:24000):k==="mkpDetailsSheet"?128:studioFields[k];
        if(fieldGuide[k]&&!placeholder)placeholder=fieldGuide[k][2];
        var attr=id+' maxlength="'+max+'" dir="'+(exp||k==="mkpDetailsSheet"?"ltr":"auto")+'" placeholder="'+esc(placeholder||"")+'"';
        return '<label class="mkx-field">'+esc(fieldNames[k])+guideLabel(k)+
          (kind==="area"?'<textarea rows="'+(k==="mkpMeasureCss"?5:2)+'" spellcheck="false"'+attr+'></textarea>':
          '<input type="text"'+attr+'>')+'</label>'+(attrIndex(k)>=0&&k!=="a7"?fxButton33(k):"")+guidance(k);
      }
      function groupField31(){
        var id=(dialog.id||"mkp")+"-groups31";
        var names=Array.from(new Set(rows.map(x=>name31(readField(x,"mkpGroup31"))).filter(Boolean)));
        return text("mkpGroup31","input",w("Choose or type a name","בחרו או הקלידו שם")).replace('<input ','<input list="'+esc(id)+'" ')+
          '<datalist id="'+esc(id)+'">'+names.map(n=>'<option value="'+esc(n)+'"></option>').join("")+'</datalist>'+
          guideHint(w("Same name = same card. Blank measures stay together. First appearance sets the order.","מדדים עם אותו שם יוצגו יחד. מדדים ללא שם קבוצה יופיעו יחד. הסדר נקבע לפי ההופעה הראשונה."));
      }
      function select(k,labels,values,defaultVal){
        var choices=values||studioFields[k],v=k==="tip"?currentTip():readField(r,k);
        return '<label class="mkx-field">'+fieldNames[k]+'<select data-setting="'+k+'">'+choices.map(function(item,i){
          return '<option value="'+item+'"'+(item===(v||defaultVal||choices[0])?' selected':'')+'>'+labels[i]+'</option>';
        }).join("")+'</select></label>';
      }
      function check(k){return '<label class="mkx-check"><input type="checkbox" data-setting="'+k+'"> '+fieldNames[k]+'</label>';}
      function group(title,controls){return '<div class="mkx-group"><h3>'+title+'</h3>'+controls+'</div>';}
      var html="",inherit=w("Object default","ברירת מחדל"),off=w("Off","כבוי"),on=w("On","פעיל");
      if(tab==="style"){
        var css=parseStudio(readField(r,"mkpMeasureCss")).rules,base=PRESETS[options.mkpPreset]||PRESETS.classic,global=parseStudio(options.mkpCss).rules;
        function control(k,title,fallback,objectWide){
          var value=(!objectWide&&css[k])||global[k]||fallback,range=STUDIO_PIXELS[k];
          return '<label class="mkx-control"><span>'+title+'</span>'+(range?'<output data-range="'+k+'">'+parseInt(value,10)+' px</output>':'')+
            '<input data-css-control="'+k+'" type="'+(range?'range" min="'+range[0]+'" max="'+range[1]+'" value="'+parseInt(value,10):'color" value="'+(/^#[0-9a-f]{6}$/i.test(value)?value:"#345675"))+'"></label>';
        }
        html=titles33(r)+objectDesign32([
          ["background-color",w("Background","רקע"),base.bg||"#ffffff"],["color",w("Value","ערך"),base.value||"#144486"],
          ["border-color",w("Border","מסגרת"),base.border||"#d1d5db"],["font-size",w("Value size","גודל הערך"),safeNum(options.valueSize,10,120,32)+"px"],
          ["padding",w("Padding","ריווח פנימי"),"8px"],["border-radius",w("Corners","עיגול פינות"),safeNum(options.radius,0,40,6)+"px"],
          ["border-width",w("Border width","עובי מסגרת"),"1px"]
        ].map(a=>control(...a,true).replace("data-css-control","data-rule32").replace("data-range","data-output32")).join(""))+designTabs()+(designPage==="layout"?panel28(r):"")+(designPage==="book"?libraryPanel():"")+
          '<div data-w-look'+(designPage==="look"?'':' hidden')+'>'+templateGrid(r)+group(w("Card appearance","מראה הכרטיס"),'<div class="mkx-colors">'+control("background-color",w("Background","רקע"),base.bg||"#fafcff")+
          control("color",w("Value","ערך"),base.value||"#144486")+control("border-color",w("Border","מסגרת"),base.border||"#d1d5db")+'</div>'+
          control("font-size",w("Value size","גודל הערך"),safeNum(options.valueSize,10,120,32)+"px")+
          control("border-radius",w("Corners","עיגול פינות"),safeNum(options.radius,0,40,6)+"px")+
          control("padding",w("Padding","ריווח פנימי"),"8px")+control("border-width",w("Border width","עובי מסגרת"),"1px")+
          extraDesignControls(css,global,base)+btn("resetcss",w("Use object design","איפוס לעיצוב האובייקט"))+'<p data-w-csswarning role="status"></p>')+
          '</div>'+(advanced?'<div data-w-code'+(designPage==="code"?'':' hidden')+'>'+codePanel()+group(w("Conditional design","עיצוב מותנה"),text("a4","area")+check("mkbSparkline"))+'</div>':"");
      }else if(tab==="icons"){
        html='<label class="mkx-check"><input type="checkbox" data-w-iconall32'+(globalIcon32?' checked':'')+'>'+w("Default icon for all measures","סמל ברירת מחדל לכל המדדים")+'</label>'+group(w("Fixed icon","סמל קבוע"),'<div class="mkx-line"><bdi data-w-chosenicon></bdi>'+btn("inheriticon",inherit)+btn("noicon",w("Remove","ללא סמל"))+'</div>'+
          '<label class="mkx-field">'+w("Category","קטגוריה")+'<select data-w-topic32>'+["all","charts","buildings","money","people","alerts","arrows","tools","legacy"].map((k,i)=>'<option value="'+k+'">'+w(["All","Charts","Buildings","Finance","People","Alerts","Arrows","Tools","Classic"][i],["הכול","תרשימים","מבנים","כספים","אנשים","התראות","חצים","כלים","קלאסי"][i])+'</option>').join("")+'</select></label>'+
          '<label class="mkx-field">'+w("Search icons","חיפוש סמלים")+'<input data-w-iconquery type="search" placeholder="'+w("Try home or chart","לדוגמה בית או גרף")+'"></label>'+
          '<div class="mkx-pictos" data-w-pictos></div><div class="mkx-line">'+btn("previcons",w("Previous","הקודם"))+'<span data-w-iconcount></span>'+btn("nexticons",w("Next","הבא"))+'</div>')+
          (advanced?group(w("Expressions","ביטויים"),text("a1","area")+text("a2","area")):"");
      }else if(tab==="tips"){
        html=group(w("On hover or click","בריחוף או בלחיצה"),
          select("tip",[w("Hover text and note","שם, ערך והסבר בריחוף"),w("Include period and note","כולל תקופה והסבר"),w("Details panel","חלונית מידע"),off],["basic","enriched","panel","off"])+
          text("mkbTooltip","area",w("Example: Requests opened this month, excluding duplicates.","לדוגמה: פניות שנפתחו החודש, ללא כפילויות."))+'<p data-w-tiphint></p>')+
          (currentTip()==="panel"?group(w("Trend","מגמה"),check("mkpTipTrend")+'<p>'+w("Uses the visible trend series in chart order. Requires a trend dimension, a sparkline and two numeric points.","נדרשים ממד מגמה, קו מגמה פעיל ושני ערכים מספריים. סדר הערכים לפי התרשים.")+'</p>'):"")+
          (advanced?group(w("Details panel fields","שדות בחלונית המידע"),(currentTip()!=="panel"?guideHint(w("Switch to Details panel above to show these fields.","כדי לראות את השדות האלה בחרו למעלה ״חלונית מידע״.")):"")+text("a5","area")+text("mkpDetailLabel1")+text("a8","area")+text("mkpDetailLabel2")+text("a9","area")):"");
      }else if(tab==="goal"){
        var mode=readField(r,"mkpGoalMode"),fixed=readField(r,"mkpGoalSource")==="fixed";
        html=(options.layoutMode==="grouped"||cube.qDimensions.length===2?group(w("Grouped cards","כרטיסים משולבים"),
          (cube.qDimensions.length<2?groupField31():"")+
          text("mkpBarColor29","input","#3289ce")+guideHint(w("Optional. Leave blank for the palette. Set a positive target below for target bars.","השאירו ריק לצבע אוטומטי. לפס לפי יעד הגדירו יעד חיובי למטה."))):"")+
          group(w("Target","יעד"),select("mkpGoalMode",[inherit,off,w("Badge","תג"),w("Progress bar","פס התקדמות"),w("Bar and difference","פס והפרש"),w("Circular gauge","מד מעגלי")])+
          ((mode&&mode!=="inherit"?mode:options.mkpGoalMode||"off")!=="off"?
          select("mkpGoalSource",[w("Number","מספר"),w("Expression","ביטוי")],null,"expression")+(fixed?text("mkpFixedGoal","input","100"):text("a10","area","Sum([Target])"))+
          select("mkpGoalDirection",[w("Higher is better","גבוה עדיף"),w("Lower is better","נמוך עדיף")])+guideHint(w("Choose Higher for sales and Lower for delays.","למכירות בחרו גבוה עדיף. לזמן המתנה בחרו נמוך עדיף."))+select("mkpFixedFormat",[
            w("Number · 4000","מספר · 4000"),w("Value ÷ target · 75%","אחוז מהיעד · 75%"),w("Rate · 0.8 = 80%","יעד בשיעור · 0.8 = 80%"),w("Previous format · automatic","תבנית קודמת · אוטומטי")],
            readField(r,"mkpFixedFormat")==="percent"?null:["plain","progress","rate"])+
          guideHint(w("For 3,000 out of 4,000 choose Value ÷ target. Choose Rate only if both numbers are fractions.","ל־3,000 מתוך 4,000 בחרו אחוז מהיעד. בחרו יעד בשיעור רק אם שני הערכים הם שברים."))+text("mkpGoalLabel")+
          '<label class="mkx-field">'+fieldNames.mkpNearPct+'<input type="number" data-setting="mkpNearPct" min="0" max="100" step="any" placeholder="0"></label>'+guideHint(w("Optional. At 5% tolerance on a target of 100, 95 is near when higher is better. Blank means 0%.","לא חובה. ביעד 100 כשגבוה עדיף, טווח של 5% מסמן 95 כקרוב ליעד. ריק פירושו 0%."))+
          (mode==="ring"?'<p>'+w("The ring shows value ÷ target. Above 100% the ring stays full. Zero or negative targets and negative values use a bar.","הטבעת מציגה ערך חלקי יעד. מעל 100% הטבעת מלאה. יעד שאינו חיובי או ערך שלילי יוצגו כפס.")+'</p>':""):""));
      }else if(tab==="second"){
        html=group(w("Second value","ערך שני"),select("mkpCompareMode",[inherit,w("Below the main value","מתחת לערך הראשי"),off,w("Next to the main value","לצד הערך הראשי")])+
          text("mkpBenchLabel","input",w("Example · Answer rate","לדוגמה שיעור מענה"))+text("a7","area","Num(Sum([Answered])/Count([CallID]), '0%')")+fxButton33("a7")+
          '<div data-w-tools331 hidden class="m33-line">'+["Sum","Avg","Only","Count","Min","Max"].map(op=>'<button type="button" class="mkb-edit" data-wrap331="'+op+'">'+op+'</button>').join("")+'</div>'+
          '<p role="status" data-w-note331></p>'+
          guideHint(w("A field alone requires a unique value. For a numeric 0/1 flag, Sum totals the flags and Avg gives their share. The target is optional.","שדה לבדו מחייב ערך יחיד. בדגל מספרי 0/1 בחרו Sum לסכום או Avg לשיעור. אין חובה להגדיר יעד."))+
          yearEditor(r)+check("mkpRelativeDelta")+
            '<p>'+w("Relative change is shown for a positive reference only.","השינוי היחסי מוצג רק כאשר ערך ההשוואה חיובי.")+'</p>');
      }else{
        html=group(w("Status by value","סטטוס לפי ערך"),bandEditor(r,select,text))+group(w("Visibility and navigation","תצוגה וניווט"),text("a6","area","=GetSelectedCount([Year]) > 0")+sheetMenu(r))+
          (advanced?group(w("Conditional colors","צבעים לפי תנאי"),text("a0","area")+text("a3","area")):"");
      }
      var intros={
        goal:[w("Target","יעד"),w("Compare the main value to a number or expression. A target is optional.","השוו את הערך הראשי למספר או לביטוי. הגדרת יעד אינה חובה.")],
        rules:[w("Choose only the action you need","בחרו רק את הפעולה הדרושה"),w("Status adds a badge. Visibility hides a card. A sheet link adds ↗. All three are independent.","סטטוס מוסיף תג. תנאי הצגה קובע מתי הכרטיס יופיע. קישור לגיליון מוסיף חץ ↗. אין צורך למלא את כל השדות.")],
        tips:[w("What should the reader see?","מה יראה המשתמש?"),w("Basic and enriched show your text on hover. Details panel adds an ⓘ button. This choice affects all cards.","במצב בסיסי או מורחב ההסבר מופיע בריחוף. חלונית המידע נפתחת בלחיצה על ⓘ. הבחירה חלה על כל הכרטיסים.")],
        icons:[w("Choose an icon","בחירת סמל"),w("Click an icon to use it. Expressions below are optional and can override it.","לחצו על סמל כדי לבחור בו. ביטוי לסמל הוא אופציונלי וגובר על הבחירה הקבועה.") ]};
      var intro=intros[tab];
      el.innerHTML=(intro?'<div class="mkh-start"><strong>'+intro[0]+'</strong>'+intro[1]+'</div>':"")+html;
      el.querySelectorAll("[data-setting]").forEach(function(x){
        var k=x.dataset.setting,v=readField(r,k);
        if(k==="a7"&&attrLink33(r.def,7)){x.readOnly=true;x.placeholder=w("Linked · use fx to change","מקושר · שינוי דרך fx")+" · "+(readField(r,"mkpBenchLabel")||attrLink33(r.def,7));}
        if(x.type==="checkbox")x.checked=k==="mkbSparkline"?v!==false:!!v;
        else if(!x.querySelector("option"))x.value=v==null?"":v;
      });
      if(tab==="icons"){get("topic32").value=topic32;get("iconquery").value=iconQuery;iconResults();}
      if(tab==="style"){
        cssError();
        if(cssBox()){
          markCode();
          cssBox().addEventListener("scroll",function(){var pre=get("syntax");if(pre){pre.scrollTop=this.scrollTop;pre.scrollLeft=this.scrollLeft;}});
        }
        el.querySelectorAll("[data-css-control]").forEach(function(x){
          var k=x.dataset.cssControl,rule=STUDIO_PIXELS[k],theme=PRESETS[options.mkpPreset]||PRESETS.classic;
          var fallback={"background-color":theme.bg||colorOf(options.bgColor,"#fafcff"),"color":theme.value||colorOf(options.valueColor,"#144486"),"border-color":theme.border||colorOf(options.borderColor,"#d1d5db"),"font-size":safeNum(options.valueSize,10,120,32),"border-radius":safeNum(options.radius,0,40,6)};
          x._reset=fallback[k]||(rule?rule[2]:x.value);
        });
      }
      syncYear();syncBands();refreshGuide(el);drawScreens28();if(tab==="second")tools331();
      if(tab==="tips")get("tiphint").textContent=currentTip()==="off"?w("Tooltips are off for this object. Turn them on to show the explanation.","המידע הנוסף כבוי באובייקט הזה. יש להפעיל אותו כדי לראות את ההסבר."):w("Plain text, no formula. It appears in analysis; leave blank to show no explanation.","טקסט רגיל, ללא ביטוי. יוצג במצב ניתוח; אפשר להשאיר ריק.");
    }
    function goPage(page){
      if(!allowed()||!rows.length&&!["measures","imports","advanced","dimensions","filters33"].includes(page))return;
      tab=page;group=null;hideMenu();updateScope();renderFields();body.scrollTop=0;
      if(get("scroll"))get("scroll").scrollTop=0;
      const focusTab=work.querySelector('[data-page="'+page+'"]');
      if(focusTab&&focusTab.scrollIntoView)focusTab.scrollIntoView({block:"nearest",inline:"nearest"});
    }
    function hideMenu(){
      if(menuButton)menuButton.setAttribute("aria-expanded","false");
      menuKey=null;menuButton=null;
      if(get("menu"))get("menu").hidden=true;
    }
    function showMenu(i){
      if(!allowed()||!rows[i])return;
      hideMenu();menuKey=activeKey=rows[i].key;
      menuButton=get("list").querySelector('[data-more="'+i+'"]');
      menuButton.setAttribute("aria-expanded","true");
      var menu=get("menu");
      menu.innerHTML=btn("editrow",w("Edit measure","עריכת מדד"))+btn("clonerow",w("Duplicate","שכפל"),false,"copy-plus")+
        btn("copyrow",w("Copy measure","העתק מדד"))+btn("stylerow",w("Design","עיצוב"))+
        btn("copylook",w("Copy design","העתק עיצוב"))+btn("pastelook",w("Apply copied design","החל עיצוב שהועתק"));
      get("clonerow").disabled=rows.length>=MAX_MEASURES;get("copyrow").disabled=!scope;
      get("pastelook").disabled=!paintCopy;
      menu.hidden=false;updateScope();
      var rect=menuButton.getBoundingClientRect(),box=dialog.getBoundingClientRect();
      var x=rect.left-box.left+(heb?0:(rect.width||25)-(menu.offsetWidth||175));
      menu.style.left=Math.max(6,Math.min(x,(dialog.clientWidth||320)-(menu.offsetWidth||175)-8))+"px";
      menu.style.top=Math.max(6,Math.min(rect.bottom-box.top+4,(dialog.clientHeight||500)-(menu.offsetHeight||210)-8))+"px";
      get("editrow").focus({preventScroll:true});
    }
    var live27=new Map(),axes=new WeakMap(),starts=new Map(),qfields=null,pendingFields=null,seq27=0,delay27;
    function axisNow(){return axes.get(rows);}
    function q27(k){return get("assistant").querySelector("[data-q-"+k+"]");}
    function leave27(){
      clearTimeout(delay27);seq27++;
      work.removeAttribute("data-quick");get("assistant").hidden=true;get("assistant").textContent="";
      if(get("newkpi"))get("newkpi").focus({preventScroll:true});
    }
    function open27(type){
      if(!allowed())return;
      get("confirm").hidden=true;
      hideMenu();hideCompletion();seq27++;clearTimeout(delay27);
      var box=get("assistant");
      work.setAttribute("data-quick","1");box.hidden=false;
      box.innerHTML='<div class="qw-head"><strong>'+w("KPI assistant","אשף המדדים")+'</strong><button type="button" class="mkb-edit" data-q-return>'+w("Back to edit","חזרה לעריכה")+'</button></div><div class="qw-scroll" data-q-view></div>';
      q27("return").onclick=leave27;
      if(type==="search")search27();else choose27();
    }
    function templates27(){
      return [
        ["single",w("Single value","מדד יחיד"),"12,500",w("One total or average","סכום, ממוצע או ספירה")],
        ["pair",w("Two values","שני ערכים"),"12,500 <em>80%</em>",w("Add a rate or another metric","אחוז או מדד נוסף לצד הערך")],
        ["target",w("Target","יעד"),'75% <i class="qw-meter"></i>',w("Compare to a fixed number","השוואה ליעד מספרי")],
        ["growth",w("Change","שינוי"),'24,600 <em>+12%</em>',w("Change from a reference measure","שינוי ביחס למדד אחר")],
        ["year",w("Previous year","שנה קודמת"),'2026 <em>↔ 2025</em>',w("Requires one selected year","נדרשת בחירה של שנה אחת")],
        ["split",w("Breakdown","פילוח"),'12 <em>·</em> 35 <em>·</em> 18',w("One tile per dimension value","כרטיס לכל ערך בממד")],
        ["trend",w("Trend","מגמה"),'128 <svg width="72" height="24" viewBox="0 0 72 24"><path d="M1 22L15 14L25 18L39 5L49 11L70 2" stroke="#008678" stroke-width="3" fill="none"/></svg>',w("Line by ordered dimension","קו לפי סדר הממד")],
        ["status",w("Status","סטטוס"),'94 <em>● '+w("Good","תקין")+'</em>',w("Three ranges, two cutoffs","שלושה טווחים לפי שני ספים")]
      ];
    }
    function choose27(){
      var v=q27("view");
      v.innerHTML='<div class="m33-line"><button type="button" class="mkb-edit" data-q-manual33>ƒx · '+w("Custom expression","ביטוי מותאם")+'</button><button type="button" class="mkb-edit" data-q-master33>'+w("Import master measures","ייבוא מדדי מאסטר")+'</button></div><h2>'+w("What should the card show?","מה להציג בכרטיס?")+'</h2><p>'+w("Select an example. Each template adds one local measure to the draft.","בחרו דוגמה. כל תבנית מוסיפה מדד מקומי לטיוטה.")+'</p><div class="qw-grid">'+templates27().map(function(a){
        return '<button type="button" data-model="'+a[0]+'"><b>'+a[1]+'</b><span dir="ltr">'+a[2]+'</span><small>'+a[3]+'</small></button>';
      }).join("")+'</div><button type="button" data-q-calc class="mkb-edit">'+w("Build an expression for the selected measure","בניית ביטוי למדד הנבחר")+'</button>';
      q27("calc").disabled=!rows.length||!!rows[pos()].def.qLibraryId;
      q27("manual33").onclick=function(){
        if(rows.length>=12)return;leave27();work.dispatchEvent(new Event("start-expression33"));
      };
      q27("master33").onclick=function(){leave27();goPage("imports");var b=get("dock32").querySelector("[data-import-master]");if(b&&!b.disabled)b.click();};
      q27("calc").onclick=function(){build27("formula");};
      v.querySelectorAll("[data-model]").forEach(function(b){b.onclick=function(){build27(b.dataset.model);};});
      v.scrollTop=0;v.querySelector("button").focus();
    }
    function fields27(){
      if(qfields)return Promise.resolve(qfields);
      if(!pendingFields)pendingFields=quickRead(app,{qFieldListDef:{qShowSystem:false,qShowHidden:false,qShowSemantic:false,qShowSrcTables:false}},function(x){return !!x.qFieldList;}).then(function(x){
        qfields=Array.from(new Set(x.qFieldList.qItems.map(function(y){return y.qName;}).filter(quickField))).sort(function(a,b){return a.localeCompare(b);});
        return qfields;
      }).catch(function(){pendingFields=null;return null;});
      return pendingFields;
    }
    function build27(kind){
      var v=q27("view"),tpl=templates27().find(function(x){return x[0]===kind;}),isAxis=["trend","split"].includes(kind),pair=kind==="pair",secondary=pair||kind==="growth",calc=kind==="formula";
      var axis=axisNow(),needAxis=isAxis&&!cube.qDimensions.length&&!(axis&&axis.field),token=++seq27;
      function here(){return token===seq27&&allowed()&&q27("view")===v;}
      function input(id,title,ph){
        return '<label>'+title+'<input data-q-'+id+' autocomplete="off" dir="auto" maxlength="500" placeholder="'+esc(ph||"")+'"></label>';
      }
      function field(id,title){
        return '<div class="qw-field">'+input(id,title,w("Search fields or type a name","חפשו שדה או הקלידו שם"))+'<div class="qw-results" data-q-results-'+id+' hidden></div></div>';
      }
      function select(id,title,items){
        return '<label>'+title+'<select data-q-'+id+'>'+items.map(function(x){return '<option value="'+x[0]+'">'+x[1]+'</option>';}).join("")+'</select></label>';
      }
      function agg(id){
        var choices=[["Sum",w("Sum","סכום")],["Count",w("Count","ספירה")],["Distinct",w("Count distinct","ספירה ייחודית")],["Avg",w("Average","ממוצע")],["Min",w("Minimum","מינימום")],["Max",w("Maximum","מקסימום")]];
        if(id==="op"&&(kind==="single"||calc))choices.unshift(["Custom",w("ƒx · Qlik expression","ƒx · ביטוי Qlik")]);
        return select(id,w("Calculation","חישוב"),choices);
      }
      var direction=select("direction",w("Better direction","כיוון השיפור"),[["higher",w("Higher","גבוה עדיף")],["lower",w("Lower","נמוך עדיף")]]);
      v.innerHTML='<button class="mkb-edit" type="button" data-q-back>'+w("All templates","כל התבניות")+'</button><h2>'+ (calc?w("Replace local formula","החלפת ביטוי מקומי"):tpl[1])+'</h2>'+
        '<div class="qw-columns"><div class="qw-inputs">'+(calc?'<p>'+esc(titleOf(rows[pos()],pos()))+'</p>':input("label",w("Card title · optional","שם המדד · רשות"),w("Automatic","אוטומטי")))+
        '<div class="qw-row">'+agg("op")+'<div data-q-fieldwrap>'+field("field",w("Main field","שדה ראשי"))+'</div></div>'+
        (kind==="single"||calc?'<label data-q-exprwrap>'+w("Qlik expression","ביטוי Qlik")+'<textarea data-q-expr dir="ltr" spellcheck="false" maxlength="24000" rows="5" aria-label="Qlik expression" placeholder="Count(Aggr(If(Avg(...),1), ...))" style="width:100%;box-sizing:border-box;resize:vertical;min-height:94px;font:14px/1.45 Consolas,monospace"></textarea></label>':"")+
        '<small data-q-state role="status">'+w("Loading fields…","טוען שדות…")+'</small>'+
        (secondary?'<h3>'+w("Second value","ערך שני")+'</h3><div class="qw-row">'+agg("op2")+field("other",w("Reference field","שדה להשוואה"))+'</div>'+
        (pair?select("format",w("Show as","צורת תצוגה"),[["share",w("Second ÷ main · %","שני חלקי ראשי · %")],["rate",w("Fraction · 0.83 → 83%","שבר · 0.83 → 83%")],["raw",w("Number","מספר")]]):'<small>'+w("Change = (main − reference) ÷ reference, for positive references.","השינוי מחושב ביחס לערך השוואה חיובי.")+'</small>')+input("extra",w("Second label · optional","תווית לערך השני · רשות")):"")+
        (kind==="target"?input("target",w("Positive target","יעד חיובי"),"4000")+direction:"")+
        (kind==="status"?'<div class="qw-row">'+input("low",fieldNames.mkpBandLow,"70")+input("high",fieldNames.mkpBandHigh,"90")+'</div>'+direction:"")+
        (kind==="year"?field("year",w("Numeric year field","שדה שנה מספרי"))+'<small>'+tpl[3]+'</small>':"")+
        (isAxis?(needAxis?field("axis",kind==="trend"?w("Ordered field, e.g. Month","שדה ממוין, למשל חודש"):w("Group by","פילוח לפי")):'<p>'+w("Reuses the object’s dimension.","שימוש בממד הקיים באובייקט.")+'</p>')+
        '<label class="qw-check"><input type="checkbox" data-q-agree>'+w("Apply this dimension layout to all cards in this object","להחיל את תצוגת הממד על כל הכרטיסים באובייקט")+'</label>':"")+
        '</div><div class="qw-live"><b>'+w("Preview · selection total","תצוגה מקדימה · סך הבחירה")+'</b><div class="qw-card" data-q-live></div><small>'+w("Dimension breakdowns and trends appear after saving. Check sorting and selections.","הפילוח והמגמה יוצגו לאחר השמירה. בדקו את המיון והבחירות.")+'</small><pre data-q-code dir="ltr"></pre></div></div>'+
        '<div class="qw-cta"><p class="qw-warn" data-q-warning role="status"></p><button type="button" class="mkb-edit mkb-primary" data-q-add>'+ (calc?w("Replace formula in draft","החלף ביטוי בטיוטה"):w("Add to draft","הוספה לטיוטה"))+'</button></div>';
      v.scrollTop=0;q27("back").onclick=function(){open27("new");};
      var names=null,latest=0,cacheKey="",result=null;
      function val(k){return q27(k)?q27(k).value.trim():"";}
      function custom335(){return !!q27("expr")&&val("op")==="Custom";}
      function sync335(){
        var custom=custom335(),f=q27("fieldwrap"),e=q27("exprwrap"),st=q27("state");
        if(f)f.hidden=custom;if(e)e.hidden=!custom;if(st)st.hidden=custom;
        if(custom&&q27("results-field"))q27("results-field").hidden=true;
      }
      function plan(){
        var main=custom335()?q27("expr").value:quickExpression(val("op"),val("field")),second="",d={qDef:main,qLabel:val("label"),mkpGoalMode:"off",mkpCompareMode:"off"},m={qDef:d},err="",layout=axis;
        function warn(x){if(!err)err=x;}
        if(!calc&&rows.length>=MAX_MEASURES)warn(w("12 measures already in use.","כבר קיימים 12 מדדים."));
        if(custom335()&&(!main.trim()||main.length>24000))warn(w("Enter a Qlik expression (up to 24,000 characters).","הזינו ביטוי Qlik (עד 24,000 תווים)."));
        ["field","other","year","axis"].forEach(function(k){if(k==="field"&&custom335())return;if(q27(k)&&(!quickField(val(k))||names&&names.length&&!names.includes(val(k))))warn(w("Choose a valid field without brackets.","בחרו שדה תקין ללא סוגריים מרובעים."));});
        if(secondary){
          var ref=quickExpression(val("op2"),val("other"));
          if(main&&ref)second=val("format")==="share"?"If(("+main+")<>0, Num(("+ref+")/("+main+"), '0%'))":val("format")==="rate"?"Num("+ref+", '0%')":ref;
          d.mkpBenchLabel=val("extra");if(d.mkpBenchLabel.length>160)warn(w("Use up to 160 characters.","עד 160 תווים."));
        }
        if(kind==="year"){
          second=priorYearFormula(main,val("year"));
          if(!second)warn(w("Choose a different, simple numeric year field.","בחרו שדה שנה מספרי אחר בעל שם פשוט."));
          d.mkpBenchLabel=w("Previous year","שנה קודמת");
        }
        if(second){putAttr(m,7,second);d.mkpCompareMode=pair?"beside":"on";d.mkpRelativeDelta=!pair;}
        if(kind==="target"){
          Object.assign(d,{mkpGoalMode:"full",mkpFixedFormat:"progress",mkpFixedGoal:val("target"),mkpGoalSource:"fixed",mkpGoalDirection:val("direction")});
          if(ambiguous29(d.mkpFixedGoal))warn(goalHint29(heb));
          else if(!(fixedGoal(d.mkpFixedGoal)>0)||d.mkpFixedGoal.length>64)warn(w("Enter a positive number, e.g. 4000.","הזינו מספר חיובי, למשל 4000."));
        }
        if(kind==="status"){
          Object.assign(d,{mkpBandMode:val("direction"),mkpBandLow:val("low"),mkpBandHigh:val("high")});warn(bandIssue(d));
        }
        if(isAxis){
          layout={mode:kind==="trend"?"trend":"tiles",field:needAxis?val("axis"):axis&&axis.field||""};
          if(kind==="trend")d.mkbSparkline=true;
          if(!q27("agree").checked)warn(w("Confirm the layout for all cards.","אשרו את התצוגה לכל הכרטיסים."));
        }
        return {m:m,error:err,axis:layout,main:main,second:second};
      }
      function draw(p){
        var el=q27("live"),d=p.m.qDef;
        if(!result){el.textContent=w("Calculating…","מחשב…");return;}
        if(result.failed){el.textContent=w("Preview unavailable. Verify the formula in Qlik.","אין תצוגה מקדימה. בדקו את הביטוי ב־Qlik.");return;}
        var a={qNum:result.amount,qText:result.display},b={qNum:result.base,qText:result.compare},attrs=[];
        attrs[7]=b;
        var goal=goalData(d,a,{qAttrExps:{qValues:attrs}},options,heb);
        var main='<strong dir="auto">'+esc(usableText(a)||"—")+'</strong>';
        el.innerHTML=(state30()!=="$"?'<small dir="auto">'+esc(state30())+'</small> ':"")+'<bdi>'+esc(d.qLabel||(custom335()?w("KPI","מדד"):val("field")))+'</bdi>'+besideValue(main,goal)+bandHtml(bandInfo(d,a,heb))+goalHtml(goal,heb);
      }
      function refresh(){
        if(!here())return;
        sync335();
        var p=plan(),key=JSON.stringify([p.main,p.second,custom335()]);
        q27("code").textContent=[p.main,p.second].filter(Boolean).join("\n\n");
        q27("warning").textContent=p.error;q27("add").disabled=!!p.error;
        if(p.error){clearTimeout(delay27);latest++;cacheKey="";result=null;q27("live").textContent="—";return;}
        if(cacheKey===key){draw(p);return;}
        cacheKey=key;result=null;draw(p);clearTimeout(delay27);
        var n=++latest;
        delay27=setTimeout(function(){
          if(!here()||n!==latest)return;
          var request={display:{qStringExpression:"="+p.main},amount:{qValueExpression:"="+p.main}};
          if(p.second){request.compare={qStringExpression:"="+p.second};request.base={qValueExpression:"="+p.second};}
          function complete(x){if(here()&&n===latest){result=x;draw(plan());}}
          var state=state30();
          if(custom335()||state!=="$"||options.context33){
            if(typeof state!=="string"||state==="<inherited>"){complete({failed:true});return;}
            var measures=[p.main,p.second].filter(Boolean).map(function(expr){return {qDef:{qDef:expr}};});
            var def={qHyperCubeDef:{qStateName:state,qContextSetExpression:options.context33||"",qMeasures:measures,qDimensions:[],qSuppressZero:false,
              qInitialDataFetch:[{qTop:0,qLeft:0,qHeight:1,qWidth:measures.length}]}};
            quickRead(app,def,function(x){return !!x.qHyperCube;}).then(function(x){
              var h=x.qHyperCube,page=h.qDataPages&&h.qDataPages[0],data=page&&page.qMatrix&&page.qMatrix[0];
              if(h.qError&&h.qError.qErrorCode||h.qStateName&&h.qStateName!==state||!data||!data[0]||data.length<measures.length||
                !h.qMeasureInfo||h.qMeasureInfo.some(function(m){return m.qError&&m.qError.qErrorCode;}))throw Error("state");
              complete({display:data[0].qText,amount:data[0].qNum,compare:data[1]&&data[1].qText,base:data[1]&&data[1].qNum});
            }).catch(function(){complete({failed:true});});return;
          }
          quickRead(app,request,function(x){return Object.prototype.hasOwnProperty.call(x,"display");}).then(complete,function(){complete({failed:true});});
        },420);
      }
      function suggest(k){
        var el=q27(k),list=q27("results-"+k);
        if(!names||!el||(k==="field"&&custom335())||document.activeElement!==el)return;
        var query=val(k).toLowerCase();
        list.textContent="";list.hidden=true;
        for(var j=0,shown=0;j<names.length&&shown<35;j++){
          if(!names[j].toLowerCase().includes(query))continue;
          var b=document.createElement("button");b.type="button";b.textContent=names[j];list.hidden=false;shown++;
          b.onmousedown=function(e){e.preventDefault();};
          b.onclick=function(){el.value=this.textContent;el.focus();list.hidden=true;refresh();};
          list.appendChild(b);
        }
      }
      ["field","other","year","axis"].forEach(function(k){
        var x=q27(k);if(!x)return;
        x.onfocus=x.oninput=function(){suggest(k);};
        x.parentElement.parentElement.onfocusout=function(e){if(!this.contains(e.relatedTarget))q27("results-"+k).hidden=true;};
        x.onkeydown=function(e){var l=q27("results-"+k);if(!l.hidden&&e.key==="ArrowDown"&&l.firstChild){e.preventDefault();l.firstChild.focus();}};
      });
      v.oninput=v.onchange=refresh;
      q27("add").onclick=function(){
        if(!here())return;
        var p=plan();if(p.error)return refresh();
        var next=rows.slice(),i=pos(),r=rows[i];
        if(calc){
          if(!r||r.def.qLibraryId)return;
          next[i]=edit(r,p.main);
        }else{
          var m=cloneDef(p.m,next.map(function(t){return t.def;}),0,cube);
          var fresh={def:m,key:++serial,name:m.qDef.qLabel||p.main,origin:null};
          next.push(fresh);starts.set(fresh.key,fresh);activeKey=fresh.key;
          if(p.axis)axes.set(next,p.axis);
        }
        if(result&&!result.failed){
          var values=[];values[7]={qText:result.compare,qNum:result.base};
          if(!calc||!studioAttr(r.def,7))live27.set(activeKey,{expr:p.main,other:p.second,tile:{value:result.display==null?"—":result.display,previewCell:{qText:result.display,qNum:result.amount},previewAttrs:{qAttrExps:{qValues:values}}}});
        }
        leave27();selected.clear();expanded.add(activeKey);tab="measures";commit(next);render();
        var item=get("list").querySelector('[data-slot="'+pos()+'"]');if(item)item.scrollIntoView({block:"nearest"});
        say(w("Draft updated. Save to apply.","הטיוטה עודכנה. שמרו כדי להחיל את השינויים."));
      };
      if(q27("expr")){
        q27("op").value="Custom";
        if(calc&&rows[pos()])q27("expr").value=formula(rows[pos()]);
        sync335();q27("expr").focus();
      }else q27("field").focus();
      refresh();
      fields27().then(function(x){
        if(!here())return;
        names=x;q27("state").textContent=x&&x.length?x.length+w(" fields · type to narrow the list"," שדות · הקלידו כדי לסנן"):w("Field list unavailable. Type the exact name without brackets.","הרשימה אינה זמינה. הקלידו שם מדויק ללא סוגריים.");
        ["field","other","year","axis"].forEach(suggest);refresh();
      });
    }
    function reset27(k){
      if(!allowed())return;
      var i=pos(),r=rows[i],src=r&&(original[r.origin]||starts.get(r.key));
      if(!src)return;
      var m=Object.assign({},r.def),d=Object.assign({},m.qDef),a=attrIndex(k),next=rows.slice();
      if(k==="tip"){tipStates.set(next,initialTip);}
      else if(a>=0){
        var existing=src.def.qAttributeExpressions||[],attrs=(m.qAttributeExpressions||[]).slice();
        attrs[a]=existing[a]||{qExpression:""};
        while(attrs.length>existing.length&&attrs[attrs.length-1].qExpression==="")attrs.pop();
        if(attrs.length||src.def.qAttributeExpressions)m.qAttributeExpressions=attrs;else delete m.qAttributeExpressions;
      }else{
        if(readField(src,k)===undefined)delete d[k];else d[k]=readField(src,k);
        if(Object.keys(d).length||src.def.qDef)m.qDef=d;else delete m.qDef;
      }
      next[i]=Object.assign({},r,{def:m});commit(next);render();
    }
    function search27(){
      var v=q27("view");
      v.innerHTML='<h2>'+w("Find a setting","חיפוש הגדרה")+'</h2><input type="search" data-q-query placeholder="'+w("Try target, CSS, color…","לדוגמה יעד, CSS, צבע…")+'"><p>'+w("Reset restores one setting to its value when you opened or added the measure.","איפוס מחזיר הגדרה אחת לערך שהיה בפתיחת המדד או בהוספתו.")+'</p><div data-q-hits></div>';
      function list(){
        var hits=q27("hits"),word=q27("query").value.trim().toLowerCase(),r=rows[pos()],src=r&&(original[r.origin]||starts.get(r.key));hits.textContent="";
        if(!r)return;
        var extraHints={
          mkpFixedFormat:w("Number keeps the target. Value ÷ target gives 75% for 3000 / 4000. Rate shows 0.8 as 80%.","מספר משאיר את היעד כמות שהוא. אחוז מהיעד מציג 75% עבור 3000 מתוך 4000. שיעור מציג 0.8 בתור 80%."),
          mkpGoalDirection:w("Higher for minimum sales. Lower for a maximum delay.","גבוה עדיף ליעד מכירות. נמוך עדיף למגבלת זמן המתנה."),
          mkpCompareMode:w("Choose where to show the second value. Enter its expression before saving.","בחרו מיקום לערך השני והזינו ביטוי לפני שמירה."),
          mkpRelativeDelta:w("Shows (value − reference) ÷ reference when the reference is positive.","מציג את ההפרש חלקי ערך ההשוואה כשהוא חיובי."),
          mkpMeasureCss:w("Example · color: #144486","לדוגמה · color: #144486"),
          mkbSparkline:w("A trend needs one ordered dimension and trend mode.","נדרש ממד ממוין אחד ומצב מגמה."),
          mkpNearPct:w("With a target of 100 and a tolerance of 5, a value of 96 is near when higher is better.","ביעד 100, טווח 5 וכיוון גבוה עדיף, 96 ייחשב קרוב ליעד.")
        };
        var pages={second:"a7 mkpCompareMode mkpBenchLabel mkpRelativeDelta",style:"mkpVisual mkpMeasureCss mkbSparkline a4",icons:"mkpCatalogIcon a1 a2",tips:"tip mkbTooltip mkpTipTrend mkpDetailLabel1 mkpDetailLabel2 a5 a8 a9",rules:"a0 a3 a6 mkpDetailsSheet"};
        Object.keys(fieldNames).forEach(function(k){
          var dest=k.indexOf("mkpBand")===0?"rules":Object.keys(pages).find(function(p){return pages[p].split(" ").includes(k);})||"goal";
          var label=tabs.find(function(a){return a[0]===dest;})[2],guide=fieldGuide[k],detail=guide?guide[1]+(guide[2]?" · "+guide[2]:""):extraHints[k]||help[dest];
          if(!(fieldNames[k]+" "+label+" "+dest+" "+k+" "+detail).toLowerCase().includes(word))return;
          var row=document.createElement("div");row.className="qw-hit";
          var dirty=src&&(k==="tip"?currentTip()!==initialTip:readField(src,k)!==readField(r,k));
          row.innerHTML='<button type="button" data-jump="'+k+'"><strong>'+esc(fieldNames[k])+'</strong> · '+label+'<small>'+esc(detail)+'</small></button>'+(dirty?'<button type="button" data-restore="'+k+'" class="mkb-edit">'+w("Reset","איפוס")+'</button>':"");
          row.firstChild.onclick=function(){
            leave27();advanced=true;if(dest==="style")designPage=k==="mkpVisual"?"layout":"code";
            if(k==="mkpDetailsSheet")linkScope="card";goPage(dest);
            var node=get("fields").querySelector('[data-setting="'+k+'"]');
            if(k==="mkpCatalogIcon")node=get("iconquery");
            if(k==="mkpVisual")node=get("fields").querySelector("[data-v28-preset]");
            if(k==="mkpDetailsSheet")node=get("loadtargets");
            if(!node||!node.getClientRects().length){
              var band=k.indexOf("mkpBand")===0;
              node=get("fields").querySelector('[data-setting="'+(band?"mkpBandMode":dest==="tips"?"tip":dest==="goal"?"mkpGoalMode":"a6")+'"]');
              say(band?w("Enable status first.","הפעילו תחילה את הסטטוס."):dest==="tips"?w("Select Details panel first.","בחרו חלונית מידע."):w("Choose a target display and a matching source.","בחרו תצוגת יעד ומקור מתאים."));
            }
            if(node){node.focus();node.scrollIntoView({block:"center"});}
          };
          if(dirty)row.lastChild.onclick=function(){reset27(k);list();};
          hits.appendChild(row);
        });
        if(!hits.childNodes.length)hits.textContent=w("No matching settings.","לא נמצאו הגדרות.");
      }
      q27("query").oninput=list;list();q27("query").focus();
    }
    // The inspector only edits the active draft. No engine writes here.
    function state30(){return cube.qStateName||expected.qStateName||"$";}
    function init30(){
      if(!work.nodeType)return;
      var stage=work.querySelector(".mkd-stage");
      if(!stage)return;
      stage.insertAdjacentHTML("beforebegin",'<button type="button" hidden data-w-compare30 aria-pressed="false"></button>');
      get("compare30").onclick=function(){if(allowed())updateSample(this.getAttribute("aria-pressed")!=="true");};
      stage.insertAdjacentHTML("afterend",'<div class="m30-nav"><small data-w-hint30></small><div>'+
        [words28[0],words28[1],w("Second value","ערך שני"),w("Target","יעד"),w("Note","הסבר")].map(function(t,i){
          return '<button type="button" data-part30="'+[0,1,4,2,3][i]+'">'+t+'</button>';
        }).join("")+'</div></div><div class="m30-check" data-w-inspect30></div>');
      get("duplicate").insertAdjacentHTML("afterend",btn("style30",w("Copy style","העתקת עיצוב")));
      get("style30").onclick=copyStyle30;
      work.addEventListener("click",function(e){
        if(!allowed()||!e.target.closest)return;
        var b=e.target.closest("[data-fix30],[data-part30],[data-reset30]");
        if(b&&work.contains(b)){
          if(b.hasAttribute("data-reset30")){
            var r=rows[pos()],old=r&&original[r.origin];if(!old)return;
            var next=rows.slice();next[pos()]=old;commit(next);render();
            say(w("Restored in draft. Undo is available.","המדד שוחזר בטיוטה. אפשר לבטל את השחזור."));return;
          }
          if(b.hasAttribute("data-fix30"))open30(+b.dataset.fix30,b.dataset.section,b.dataset.field);
          else part30(pos(),+b.dataset.part30);
          return;
        }
        if(!get("card").contains(e.target)||!rows.length)return;
        if(get("compare30").getAttribute("aria-pressed")==="true"){updateSample();return;}
        var tile=e.target.closest(".mg29-tile"),idx=pos();
        if(tile&&cube.qDimensions.length<2){
          var raw=tile.dataset.row30;
          if(raw!==undefined)idx=+raw;
        }
        if(e.target.closest(".mg29-track,.mg29-scale,.mkb-goal,.mkb-target,.mkb-progress,.mkb-band"))return part30(idx,2);
        if(e.target.closest(".mkb-secondary,.mkb-compare,[data-mv-part=second]"))return open30(idx,"second","a7");
        if(e.target.closest("svg,[data-mv-part=icon]"))return open30(idx,"icons","");
        if(e.target.closest("[data-name33]"))return open30(idx,"style","mkpName33");
        part30(idx,e.target.closest(".mkx-label,.mg29-label,[data-mv-part=title]")?0:1);
      });
    }
    function part30(i,p){
      if(p===4)return open30(i,"second","a7");
      if(p>=2)return open30(i,p===2?"goal":"tips",p===2?"mkpGoalMode":"mkbTooltip");
      selected28=p;designPage="layout";open30(i,"style","");
    }
    function open30(i,page,key){
      if(!allowed()||!rows[i])return;
      activeKey=rows[i].key;expanded.add(activeKey);
      if(page==="rules")advanced=true;
      render();goPage(page);
      var field=page==="measures"?get("list").querySelector('[data-formula="'+i+'"]'):
        key?get("fields").querySelector('[data-setting="'+key+'"]'):
        get("fields").querySelector(page==="style"?'[data-v28-part="'+selected28+'"]':"button");
      if(field){field.focus({preventScroll:true});field.scrollIntoView({block:"nearest"});}
    }
    function copyStyle30(){
      if(!allowed()||!rows.length||!selected.size)return;
      var source=makeDesign("Style"),r=rows[pos()],def=r.def.qDef||{};
      if(!isDesign(source)){say(w("Check design settings.","בדקו את הגדרות העיצוב."));return;}
      var count=0,next=rows.map(function(row){
        if(row===r||!selected.has(row.key))return row;
        var m=Object.assign({},row.def);
        m.qDef=Object.assign({},m.qDef,{mkpName33:def.mkpName33||"",mkpDim33:def.mkpDim33||"",mkpCaption33:def.mkpCaption33||"",mkpVisual:source.visual||"",mkpMeasureCss:source.css,mkpCatalogIcon:source.icon,mkbSparkline:source.spark});
        count++;return Object.assign({},row,{def:m});
      });
      if(!count)return;
      if(JSON.stringify(next)!==JSON.stringify(rows)){commit(next);render();}
      say(w("Style applied in draft · ","העיצוב הוחל בטיוטה · ")+count);
    }
    function sync30(){
      if(!work.nodeType||!get("inspect30"))return;
      var i=pos(),r=rows[i],old=r&&original[r.origin],panel=get("inspect30"),copy=get("style30");
      var n=selected.size-(r&&selected.has(r.key)?1:0);
      copy.hidden=!n;copy.disabled=busy||done||!n;
      copy.textContent=w("Style from #","עיצוב ממדד ")+(i+1)+" → "+n;
      copy.title=w("Copy the current design to the other checked measures. Formulas and targets stay unchanged.","העתקת העיצוב למדדים המסומנים האחרים. ביטויים ויעדים יישמרו.");
      copy.setAttribute("aria-label",copy.title);
      get("hint30").parentElement.hidden=panel.hidden=!r;
      get("compare30").hidden=!old||JSON.stringify(old.def)===JSON.stringify(r.def);
      if(!r)return;
      get("hint30").textContent=w("Click a value or title to edit","לחצו על ערך או כותרת לעריכה");
      var list=[];
      function issue(j,page,k,note){
        list.push('<button type="button" data-fix30="'+j+'" data-section="'+page+'" data-field="'+k+'"><bdi>#'+(j+1)+'</bdi> '+esc(note)+'</button>');
      }
      rows.forEach(function(x,j){
        var d=x.def.qDef||{},mode=d.mkpGoalMode&&d.mkpGoalMode!=="inherit"?d.mkpGoalMode:options.mkpGoalMode||"off";
        if(!x.def.qLibraryId&&!String(formula(x)||"").trim())issue(j,"measures","",formulaEdited(x)?w("Enter a formula","חסר ביטוי"):w("Existing empty formula · unchanged","ביטוי ריק קיים · ללא שינוי"));
        if(mode!=="off"){
          if(d.mkpGoalSource==="fixed"){
            if(!Number.isFinite(fixedGoal(d.mkpFixedGoal)))issue(j,"goal","mkpFixedGoal",ambiguous29(d.mkpFixedGoal)?goalHint29(heb):w("Enter a numeric target","הזינו יעד מספרי"));
            else if(["rate","percent"].includes(d.mkpFixedFormat)&&Math.abs(fixedGoal(d.mkpFixedGoal))>1)issue(j,"goal","mkpFixedFormat",w("Check rate units. 0.8 means 80%.","בדקו את יחידות היעד. 0.8 מייצג 80%."));
          }else if(!String(studioAttr(x.def,10)).trim()&&!attrLink33(x.def,10)&&changedFields(x,original[x.origin]).some(k=>["mkpGoalMode","mkpGoalSource","a10"].includes(k)))
            issue(j,"goal","a10",w("Optional target is empty and will stay hidden","היעד ריק ויישאר מוסתר"));
        }
        if(["beside","on"].includes(d.mkpCompareMode)&&!attrLink33(x.def,7)&&!String(studioAttr(x.def,7)).trim())issue(j,"second","a7",w("Add a second expression","חסר ביטוי לערך השני"));
        if(bandIssue(d))issue(j,"rules","mkpBandLow",bandIssue(d));
        if(d.mkbTooltip&&currentTip()==="off")issue(j,"tips","tip",w("Notes are hidden","ההסברים מוסתרים"));
        if(d.mkpBarColor29&&!safeColor(d.mkpBarColor29))issue(j,"goal","mkpBarColor29",w("Check bar color","בדקו את צבע הפס"));
      });
      var edited=old&&JSON.stringify(old.def)!==JSON.stringify(r.def);
      var out='<div class="m30-meta"><strong>'+w("Draft check","בדיקת טיוטה")+'</strong><bdi>'+esc(state30()==="$"?w("Default state","מצב ברירת מחדל"):state30())+'</bdi></div>'+
        (list.length?list.join(""):'<span class="m30-pass">✓ '+w("Basic settings checked","הגדרות בסיסיות תקינות")+'</span>')+
        (edited?'<button type="button" data-reset30>'+w("Restore measure #","שחזור מדד ")+(i+1)+w(" to original"," למצב המקורי")+'</button>':"");
      if(panel._markup!==out){panel.innerHTML=out;panel._markup=out;}
    }
    function mountGuided(){
      get("newkpi").onclick=function(){open27("new");};
      get("settings27").onclick=function(){open27("search");};
      get("scope").addEventListener("change",function(){
        if(!allowed())return;
        var key=Number(this.value),i=rows.findIndex(function(r){return r.key===key;});if(i<0)return;
        activeKey=key;group=null;hideMenu();
        if(tab==="measures"){
          expanded.add(key);render();var el=get("list").querySelector('[data-slot="'+i+'"]');
          if(el&&el.scrollIntoView)el.scrollIntoView({block:"nearest"});
        }else goPage(tab);
      });
      work.querySelectorAll("[data-page]").forEach(function(x){x.addEventListener("click",function(){goPage(x.dataset.page);});});
      ["simple","expert"].forEach(function(k){get(k).addEventListener("click",function(){
        if(!allowed())return;advanced=k==="expert";if(tab==="style")designPage=advanced?"code":"look";goPage(tab);
      });});
      var fields=get("fields");
      fields.addEventListener("focusout",function(){group=null;});
      function input(e){
        if(!allowed())return;
        var x=e.target,k=x.dataset.setting,rule=x.dataset.cssControl;
        if(x===get("iconquery")){iconQuery=x.value;iconPage=0;iconResults();return;}
        if(x.dataset.fx&&Object.prototype.hasOwnProperty.call(CODE_VALUES,x.dataset.fx)){
          if(x.querySelector("option")&&e.type!=="change")return;
          var extra=parseStudio(readField(rows[pos()],"mkpMeasureCss"));if(extra.problems.length)return;
          if(x.value)extra.rules[x.dataset.fx]=x.value;else delete extra.rules[x.dataset.fx];
          var extraText=rulesText(extra.rules,"\n");
          if(!parseStudio(extraText).problems.length){writeFields({mkpMeasureCss:extraText},x.dataset.fx);if(cssBox())cssBox().value=extraText;markCode();}
          return;
        }
        if(rule&&(Object.prototype.hasOwnProperty.call(STUDIO_PIXELS,rule)||STUDIO_COLORS.includes(rule))){
          var parsed=parseStudio(readField(rows[pos()],"mkpMeasureCss"));if(parsed.problems.length)return;
          var css=parsed.rules;
          css[rule]=x.type==="range"?(Number(x.value)?x.value+"px":"0"):x.value;
          if(rule==="border-width"&&Number(x.value)>0)css["border-style"]="solid";
          var str=rulesText(css,"\n");writeFields({mkpMeasureCss:str},rule);
          var raw=fields.querySelector('[data-setting="mkpMeasureCss"]');if(raw)raw.value=str;
          var output=fields.querySelector('[data-range="'+rule+'"]');if(output)output.textContent=x.value+" px";
          cssError();return;
        }
        if(!k)return;
        if(k==="a7"&&attrLink33(rows[pos()].def,7))return;
        var select=x.querySelector("option");
        if((select||x.type==="checkbox")&&e.type!=="change")return;
        var v=x.type==="checkbox"?x.checked:x.value;
        if(k==="mkpNearPct")v=x.value===""?(x.validity&&x.validity.badInput?"invalid":0):Number(x.value);
        if(k==="tip"){
          if(v!==currentTip()){var next=rows.slice();tipStates.set(next,v);commit(next);}
        }else{
          var obj={};obj[k]=v;
          if(k==="a7"&&e.type==="change"&&!v.trim()&&["on","beside"].includes(readField(rows[pos()],"mkpCompareMode"))){
            obj.mkpCompareMode="off";fields.querySelector('[data-setting="mkpCompareMode"]').value="off";
          }
          if(k==="a7"&&e.type==="input"&&v.trim()&&!["on","beside"].includes(readField(rows[pos()],"mkpCompareMode"))){
            obj.mkpCompareMode="on";fields.querySelector('[data-setting="mkpCompareMode"]').value="on";
          }
          writeFields(obj,select||x.type==="checkbox"?null:k);
        }
        if(k==="mkpMeasureCss"){
          cssError();
          if(e.type==="change")syncCssControls();
        }
        if(select&&["tip","mkpGoalMode","mkpGoalSource","mkpBandMode"].includes(k)){
          renderFields();var again=fields.querySelector('[data-setting="'+k+'"]');if(again)again.focus({preventScroll:true});
        }
      }
      function syncCssControls(){
        var parsed=parseStudio(readField(rows[pos()],"mkpMeasureCss"));
        if(parsed.problems.length)return;
        fields.querySelectorAll("[data-css-control]").forEach(function(x){
          var key=x.dataset.cssControl,v=parsed.rules[key]||parseStudio(options.mkpCss).rules[key];
          if(x.type==="range"){
            x.value=v?String(parseInt(v,10)):x._reset;
            fields.querySelector('[data-range="'+key+'"]').textContent=x.value+" px";
          }else x.value=v&&/^#[a-f0-9]{6}$/i.test(v)?v:x._reset;
        });
      }
      fields.addEventListener("input",input);fields.addEventListener("change",input);designEvents();metricEvents(fields);guideEvents(fields);mount28(fields);
      fields.addEventListener("click",function(e){
        if(!allowed())return;
        var b=e.target.closest("button");if(!b||b.disabled)return;
        if(b===get("resetcss")){writeFields({mkpMeasureCss:""});renderFields();return;}
        if(b===get("nexticons"))iconPage++;
        else if(b===get("previcons"))iconPage--;
        else if(b===get("noicon")||b===get("inheriticon")||b.dataset.symbol!==undefined){
          var v=b===get("noicon")?"none":b===get("inheriticon")?"":b.dataset.symbol;
          if(cleanIcon(v)!==null){if(globalIcon32)stage32({mkpCatalogIcon:v});else writeFields({mkpCatalogIcon:v});}
        }else return;
        iconResults();
      });
      var list=get("list");
      list.addEventListener("contextmenu",function(e){
        var el=e.target.closest("[data-slot]");
        if(!el||e.target.closest("input")||e.target.closest("textarea")||!allowed())return;
        e.preventDefault();showMenu(+el.dataset.slot);
      });
      list.addEventListener("focusin",function(e){
        var row=e.target.closest("[data-slot]");
        if(row&&allowed()&&(e.target.dataset.rename!==undefined||e.target.dataset.formula!==undefined)){
          activeKey=rows[+row.dataset.slot].key;updateScope();
        }
      });
      dialog.addEventListener("click",function(e){
        if(menuKey!==null&&!e.target.closest("[data-w-menu]")&&!e.target.closest("[data-more]"))hideMenu();
      });
      get("menu").addEventListener("click",function(e){
        var b=e.target.closest("button"),i=rows.findIndex(function(r){return r.key===menuKey;});
        if(i<0||!allowed()||!b||b.disabled)return;
        var r=rows[i];hideMenu();
        if(b===get("editrow")){
          expanded.add(r.key);render();var field=list.querySelector('[data-rename="'+i+'"]')||list.querySelector('[data-formula="'+i+'"]')||list.querySelector('[data-expand="'+i+'"]');field.focus();
        }else if(b===get("clonerow"))append([r]);
        else if(b===get("copyrow")){selected=new Set([r.key]);render();get("copy").click();}
        else if(b===get("stylerow"))goPage("style");
        else if(b===get("copylook")){
          var def=r.def.qDef||{};
          paintCopy={mkpName33:def.mkpName33||"",mkpDim33:def.mkpDim33||"",mkpCaption33:def.mkpCaption33||"",mkpBarColor29:def.mkpBarColor29||"",mkpVisual:def.mkpVisual||"",mkpMeasureCss:controlledCss(def.mkpMeasureCss),mkpCatalogIcon:cleanIcon(def.mkpCatalogIcon)||cleanIcon(def.mkbIcon)||"",mkbSparkline:def.mkbSparkline!==false};
          say(w("Design copied for this draft.","העיצוב הועתק לטיוטה זו."));
        }else if(b===get("pastelook")&&paintCopy)writeFields(paintCopy);
      });
    }
    function say(s){
      var message=get("message");
      message.removeAttribute("data-error");
      message.textContent=s||"";
    }
    function draftError(err){
      if(Number.isInteger(err.measureIndex)){
        get("filter32").value="";
        open30(err.measureIndex,"measures","");
      }
      say(err.message);
      get("message").setAttribute("data-error","1");
    }
    function live(){return current()&&dialog.open&&mode(self)==="edit";}
    function changed(){return dirty32()||!!axisNow()||differentLink()||bookDirty()||currentTip()!==initialTip||rows!==original&&rows.some(function(r,i){
      return !original[i]||r.origin!==i||JSON.stringify(r.def)!==JSON.stringify(original[i].def);
    });}
    function clip(){
      if(measureClip&&Date.now()-measureClip.time>=CLIPBOARD_MS)measureClip=null;
      return scope&&measureClip&&measureClip.scope===scope?measureClip.entries:null;
    }
    function allowed(){return active&&live()&&!busy&&!done;}
    function invalidate(){review=-1;revision++;get("diff").hidden=true;get("diff").textContent="";}
    function setButtons(){
      updateScope();
      var n=selected.size,full=rows.length>=MAX_MEASURES,locked=busy||done;
      var local=chosen().filter(function(r){return !r.def.qLibraryId;}),available=clip(),dirty=changed();
      var reviewed=review===revision,find=get("find").value,match=0;
      if(searchOpen&&find)local.forEach(function(r){match+=formula(r).split(find).length-1;});
      get("count").textContent=rows.length+w(" of "," מתוך ")+MAX_MEASURES+w(" measures"," מדדים");
      get("all").checked=n===rows.length;get("all").indeterminate=n>0&&n<rows.length;
      get("all").disabled=locked;
      get("undo").disabled=locked||!undo.length;
      get("redo").disabled=locked||!redo.length;
      get("duplicate").hidden=get("copy").hidden=!n;
      get("duplicate").disabled=locked||!n||full||rows.length+n>MAX_MEASURES;
      get("copy").disabled=locked||!n||!scope;
      get("paste").hidden=get("clear").hidden=!available;
      get("paste").disabled=locked||!available||available.length+rows.length>MAX_MEASURES;
      get("paste").textContent=w("Paste","הדבק")+(available?" ("+available.length+")":"");
      get("clear").disabled=locked||!available;
      get("tools").hidden=!local.length;
      get("tools").disabled=locked;
      if(!local.length)searchOpen=false;
      get("tools").setAttribute("aria-expanded",String(searchOpen));
      get("search").hidden=!searchOpen;
      get("matches").textContent=w("Local measures only · ","מדדים מקומיים בלבד · ")+local.length+
        (find?w(" · Matches "," · התאמות ")+match:w(" · Case sensitive"," · חיפוש מדויק עם הבחנה בין אותיות גדולות לקטנות"));
      get("replace").textContent=find&&!get("with").value?w("Remove matches","מחק התאמות"):w("Replace all","החלף הכול");
      get("replace").title=get("replace").textContent;
      get("replace").setAttribute("aria-label",get("replace").textContent);
      get("replace").disabled=locked||!searchOpen||!match||find===get("with").value;
      get("guide").textContent=n?w("Selected ","נבחרו ")+n:w("Select measures to duplicate, copy or replace text","סמנו מדדים לשכפול, להעתקה או להחלפת טקסט");
      var note="";
      if(n&&!local.length)note=w("Linked copies keep their original master formula.","שכפול מדד מאסטר שומר על הקישור לביטוי המקורי.");
      if(n&&local.length&&local.length<n)note=w("Find and replace skips master measures.","החיפוש וההחלפה חלים רק על מדדים מקומיים.");
      if(n&&!scope)note=w("Copy requires an active app.","להעתקה נדרש יישום פעיל.");
      if(rows.length+n>MAX_MEASURES||available&&available.length+rows.length>MAX_MEASURES)
        note=w("Limit of 12 measures. Free slots ","אפשר להוסיף עד 12 מדדים. מקומות פנויים ")+(MAX_MEASURES-rows.length);
      get("note").textContent=note;get("note").hidden=!note;
      get("preview").disabled=locked||!dirty;
      get("preview").hidden=reviewed;
      get("apply").hidden=false;get("apply").disabled=locked||!dirty;
      filter32();
      get("discard").hidden=!dirty||locked;
      get("state").textContent=done?w("Saved","נשמר"):busy?w("Saving…","שומר…"):dirty?w("Unsaved changes","שינויים שלא נשמרו"):w("No changes yet","אין שינויים עדיין");
      get("state").setAttribute("data-dirty",dirty?"1":"0");
      rows.forEach(function(r,i){
        var el=get("list").querySelector('[data-slot="'+i+'"]');
        if(!el)return;
        el.setAttribute("data-selected",selected.has(r.key)?"1":"0");
        el.querySelector("[data-name]").textContent=titleOf(r,i);
        var badge=el.querySelector("[data-mark]"),src=original[r.origin];
        badge.textContent=!src?w("New","חדש"):JSON.stringify(src.def)!==JSON.stringify(r.def)?w("Edited","נערך"):r.origin!==i?w("Moved","הועבר"):"";
        badge.hidden=!badge.textContent;
      });
    }
    function commit(next,typing){
      get("confirm").hidden=true;
      if(!typing||typing!==group){
        undo.push(rows);if(undo.length>40)undo.shift();
      }
      if(!axes.has(next)&&axisNow())axes.set(next,axisNow());
      if(!linkStates.has(next))linkStates.set(next,links());
      if(!libraryStates.has(next))libraryStates.set(next,book());
      if(!extras32.has(next))extras32.set(next,state32());
      if(!tipStates.has(next))tipStates.set(next,currentTip());
      rows=next;group=typing||null;redo=[];invalidate();say("");setButtons();
    }
    function formula(row){return row.def.qDef&&row.def.qDef.qDef||"";}
    function render(){
      hideMenu();var list=get("list");
      list.innerHTML=rows.map(function(r,i){
        var locked=!!r.def.qLibraryId,rename=editableCaption(r.def),shown=expanded.has(r.key),num=i+1;
        var type=locked?w("Master","מאסטר"):w("Local","מקומי");
        var help=locked?w("Linked to Master items. Edit the original there. Duplicating keeps the link.","הביטוי מנוהל בפריטי המאסטר של Qlik. כדי לשנות אותו, ערכו את מדד המאסטר. שכפול שומר על הקישור."):
          w("This expression applies only to this object.","הביטוי שייך לאובייקט הזה בלבד.");
        function arrow(dir,label,off){
          return '<button type="button" class="mkb-edit" aria-label="'+label+' '+num+'" title="'+label+'" data-'+dir+'="'+i+'"'+(off?' disabled':'')+'>'+glyph("arrow-"+dir)+'</button>';
        }
        return '<div class="mkb-work-row" data-slot="'+i+'" data-shown="'+Number(shown)+'"><div class="mkb-work-top">'+
          '<span class="mkb-grip" draggable="true" data-grip="'+i+'" title="'+w("Drag to reorder","גררו לשינוי הסדר")+'">'+glyph("grip-vertical")+'</span>'+
          '<input type="checkbox" data-pick="'+i+'" aria-label="'+w("Select measure ","בחירת מדד ")+num+'">'+
          '<button type="button" data-expand="'+i+'" aria-expanded="'+shown+'" title="'+help+'">'+
          '<span class="mkb-index">'+num+'</span><bdi data-name></bdi><small data-mark hidden></small>'+
          '<span class="mkb-kind '+(locked?'mkb-master':'mkb-local')+'">'+glyph(locked?"link-2":"square-function")+type+'</span>'+glyph("chevron-down")+'</button>'+
          '<button type="button" class="mkb-edit" data-more="'+i+'" aria-expanded="false" aria-label="'+w("Actions ","פעולות ")+num+'" title="'+w("More actions","פעולות נוספות")+'">'+glyph("ellipsis")+'</button>'+
          arrow("up",w("Move up","העברה למעלה"),i===0)+arrow("down",w("Move down","העברה למטה"),num===rows.length)+'</div>'+
          '<div data-panel="'+i+'"'+(shown?'':' hidden')+'>'+
          (locked?'<div class="mkb-explain">'+help+'</div><div class="mkb-id">'+w("Master ID","מזהה מאסטר")+' · <bdi dir="ltr">'+esc(r.def.qLibraryId)+'</bdi></div>':
          (rename?'<label>'+w("Display name","שם לתצוגה")+' <span>'+w("Optional","לא חובה")+'</span><input class="mkb-rename" dir="auto" maxlength="500" data-rename="'+i+'" placeholder="'+w("Example · Orders","לדוגמה מספר הזמנות")+'"></label>'+guideHint(w("Blank uses the automatic Qlik title.","השאירו ריק לכותרת אוטומטית של Qlik.")):
          '<div class="mkb-explain">'+w("The display name is calculated by Qlik.","שם התצוגה מחושב על ידי Qlik.")+'</div>')+
          '<label>'+w("Qlik expression","ביטוי החישוב")+' <span>'+w("This object only","באובייקט הזה בלבד")+'</span>'+
          '<textarea rows="2" dir="ltr" spellcheck="false" maxlength="24000" data-formula="'+i+'"></textarea></label>'+guideHint(w("Required. Use a Qlik calculation such as Count([OrderID]). Replace OrderID with your field.","חובה. הזינו חישוב Qlik כמו Count([OrderID]). החליפו את OrderID בשם השדה שלכם.")))+'<div class="v332-actions">'+fxButton33(i)+secondButton332(i)+'</div><div class="mkx-extra" data-extra hidden>'+w('Client ID','מזהה מקומי')+' · <bdi dir="ltr">'+esc(clientId(r.def)||'—')+'</bdi></div></div></div>';
      }).join("");
      var existing=new Set();
      rows.forEach(function(r,i){
        var input=list.querySelector('[data-formula="'+i+'"]');
        if(input){input.value=formula(r);}
        var title=list.querySelector('[data-rename="'+i+'"]');
        if(title){title.value=r.def.qDef.qLabel||"";title.placeholder=w("Automatic name from the expression","שם אוטומטי לפי הביטוי");}
        existing.add(r.key);list.querySelector('[data-pick="'+i+'"]').checked=selected.has(r.key);
      });
      selected.forEach(function(k){if(!existing.has(k))selected.delete(k);});
      setButtons();renderFields();
    }
    function transfer(from,to){
      if(!allowed()||!rows[from]||!rows[to]||from===to)return;
      activeKey=rows[from].key;var next=rows.slice();next.splice(to,0,next.splice(from,1)[0]);commit(next);render();
      var handle=get("list").querySelector('[data-pick="'+to+'"]');if(handle)handle.focus({preventScroll:true});
      say(w("Moved to position ","הועבר למיקום ")+(to+1));
    }
    function chosen(){return rows.filter(function(r){return selected.has(r.key);});}
    function append(items,delta32){
      if(!items||!items.length||items.length+rows.length>MAX_MEASURES){say(w("Limit of 12 measures.","מגבלה של 12 מדדים."));return;}
      if(items.some(function(r){return r.captionChanged&&((r.name!==""&&!r.name.trim())||!editableCaption(r.def));})){say(w("Check the labels.","בדוק את התוויות."));return;}
      var next=rows.slice(),keys=new Set();
      items.forEach(function(r){
        var def=cloneDef(r.def,next.map(function(x){return x.def;}),0,cube);
        var key=++serial;keys.add(key);next.push({key:key,origin:null,def:def,name:r.name});starts.set(key,next[next.length-1]);
      });
      activeKey=next[rows.length].key;selected=keys;
      var first=next[rows.length];if(!first.def.qLibraryId)expanded.add(first.key);
      if(delta32)extras32.set(next,Object.assign({},state32(),delta32));
      commit(next);render();
      var added=get("list").querySelector('[data-slot="'+(next.length-items.length)+'"]');
      if(added&&added.scrollIntoView)added.scrollIntoView({block:"nearest"});say(w("Added to the draft. Save to apply.","נוסף לטיוטה. שמרו כדי להחיל את השינויים."));
    }
    function edit(row,text){
      var def=Object.assign({},row.def,{qDef:Object.assign({},row.def.qDef,{qDef:text})});
      return Object.assign({},row,{def:def});
    }
    function formulaEdited(row){
      var before=original[row.origin];
      return !before||formula(before)!==formula(row);
    }
    function checkDraft(){
      var x=state32();
      if(x.repair){
        if(Object.keys(x).length!==1||!sameStudioObject(rows,original)||axisNow()||differentLink()||bookDirty()||currentTip()!==initialTip)throw Error(w("Save repairs separately.","שמרו תיקון מזהים בנפרד."));
        return;
      }
      if(x.context33!==undefined&&x.context33&&!/^\{[\s\S]*\}$/.test(x.context33.trim()))throw Error(w("Wrap the filter in braces.","יש לעטוף את הסינון בסוגריים מסולסלים."));
      if(x.legacyDim&&axisNow())throw Error(w("Choose one dimension source.","בחרו מקור ממד אחד."));
      if(x.mkpCss!==undefined&&parseStudio(x.mkpCss).problems.length)throw Error(w("Check object CSS.","בדקו CSS כללי."));
      if(differentLink()&&links().mkpDetailsSheet&&!safeSheetId(links().mkpDetailsSheet))throw Error(w("Choose a valid sheet for the whole object.","בחרו גיליון תקין עבור האובייקט."));
      if(!changed())throw Error(w("No changes.","אין שינויים."));
      rows.forEach(function(row,i){
        var caption=row.def.qDef&&row.def.qDef.qLabel;
        if(row.captionChanged&&((caption!==""&&!caption.trim())||!editableCaption(row.def)))throw Error(w("Check label ","בדוק תווית ")+(i+1));
        // Use original identity, even after drag-and-drop. Leave existing placeholders intact.
        if(!row.def.qLibraryId&&formulaEdited(row)){
          var expr=formula(row);
          if(typeof expr!=="string"||!expr.trim()||expr.length>24000){
            var error=Error(w("Not saved. Measure #","לא נשמר. מדד מס׳ ")+(i+1)+
              (expr.length>24000?w(" exceeds 24,000 characters."," חורג מ־24,000 תווים."):w(" needs a formula."," דורש ביטוי.")));
            error.measureIndex=i;
            throw error;
          }
        }
      });
      rows.forEach(function(r,i){
        var def=r.def.qDef||{},old=original[r.origin],changedKeys=changedFields(r,old);
        changedKeys.forEach(function(k){
          if(attrIndex(k)<0&&!studioValid(k,def[k]))throw Error((i+1)+" · "+fieldNames[k]+w(" · Invalid value"," · ערך לא תקין"));
        });
        if((def.mkpCompareMode==="beside"||def.mkpCompareMode==="on")&&changedKeys.some(function(k){return k==="mkpCompareMode"||k==="a7";})&&!attrLink33(r.def,7)&&!studioAttr(r.def,7).trim())
          throw Error((i+1)+w(" · Add the second expression or switch off comparison."," · הזינו ביטוי לערך השני או כבו את ההשוואה."));
        if(changedKeys.some(function(k){return /^mkpBand/.test(k);})&&bandIssue(def))throw Error((i+1)+" · "+bandIssue(def));
        var goalMode=def.mkpGoalMode&&def.mkpGoalMode!=="inherit"?def.mkpGoalMode:options.mkpGoalMode||"off";
        // An unset expression target is dormant. A configured fixed value is still validated.
        if(def.mkpGoalSource==="fixed"&&changedKeys.some(function(k){return ["mkpGoalSource","mkpFixedGoal","mkpGoalMode"].includes(k);})&&
           goalMode!=="off"&&!Number.isFinite(fixedGoal(def.mkpFixedGoal)))throw Error((i+1)+(ambiguous29(def.mkpFixedGoal)?goalHint29(heb):w(" · Enter a numeric target"," · יש להזין יעד מספרי")));
      });
      try{var testPatches=batchPatches(cube,cube,rows,dirty32()||differentLink()||bookDirty()||currentTip()!==initialTip);quickAxis(cube,{rows:rows,axis:axisNow(),extra32:state32()},testPatches);}catch(e){throw Error(w("Check IDs, formulas and custom sort order.","בדוק מזהים, ביטויים וסדר מיון מותאם."));}
    }
    function preview(){
      try{checkDraft();}catch(error){draftError(error);return;}
      var diff=get("diff");
      diff.innerHTML='<strong>'+w("Review changes","סקירת שינויים")+'</strong>'+summary32()+(axisNow()?'<div>'+w("All cards · dimension","כל הכרטיסים · ממד")+' · '+esc(axisNow().field||w("Existing","קיים"))+' · '+esc(axisNow().mode)+'</div>':"")+reviewLink()+reviewBook()+(currentTip()===initialTip?'':'<div>'+fieldNames.tip+' · <bdi dir="ltr">'+esc(initialTip)+' → '+esc(currentTip())+'</bdi></div>')+rows.map(function(r,i){
        var prev=r.origin===null?null:original[r.origin],newText=r.def.qLibraryId?w("Linked master measure","מדד מאסטר מקושר"):formula(r);
        var renamed=prev&&(prev.def.qDef||{}).qLabel!==(r.def.qDef||{}).qLabel;
        var extra=reviewFields(r,prev);if(!extra&&prev&&!renamed&&prev.origin===i&&formula(prev)===formula(r))return "";
        var moved=(prev?String(r.origin+1):w("New","חדש"))+" → "+(i+1);
        return '<div><bdi dir="ltr">'+moved+'</bdi> · '+(renamed?'<s>'+esc(prev.name)+'</s> ':'')+'<bdi>'+esc(titleOf(r,i))+'</bdi>'+
          (prev&&formula(prev)!==formula(r)?'<del dir="ltr">'+esc(formula(prev))+'</del>':'')+
          (prev&&formula(prev)===formula(r)?'':'<code dir="ltr">'+esc(newText)+'</code>')+extra+'</div>';
      }).join("");
      diff.hidden=false;review=revision;setButtons();group=null;
      say(w("Review the order and formulas. Qlik calculates after saving.","בדוק את הסדר והביטויים. החישוב מתבצע לאחר השמירה."));
      if(diff.scrollIntoView)diff.scrollIntoView({block:"nearest"});
    }
    function askExit(){
      if(!active)return true;
      if(busy)return false;
      if(!done&&changed()){
        get("confirm").hidden=false;get("stay").focus();return false;
      }
      return true;
    }
    function leave(){
      if(preview331)clearTimeout(preview331.timer);preview331=null;
      if(work.getAttribute("data-quick")==="1")leave27();
      hideMenu();imported=null;ioSeq++;hideCompletion();heading.textContent=homeTitle;hint.textContent=homeHint;dialog.removeAttribute("data-editing");
      active=false;home.hidden=true;work.hidden=true;
    }
    function init(){
      work.innerHTML='<div class="mkb-work-bar mkb-nav">' +
        btn("newkpi",w("+ Create KPI","+ יצירת מדד"))+btn("settings27",w("Find setting","חיפוש הגדרה"),false,"search",true)+
        '<strong data-w-count></strong>'+btn("undo",w("Undo","ביטול פעולה"),false,"undo-2",true)+btn("redo",w("Redo","ביצוע חוזר"),false,"redo-2",true)+'</div>'+
        '<div data-w-confirm hidden class="mkb-ask">'+w('Discard unsaved changes?','למחוק שינויים שלא נשמרו?')+
        btn("stay",w("Keep editing","המשך עריכה"),true)+btn("drop",w("Discard","מחק טיוטה"))+'</div>'+
        pane33()+'<section class="qw-panel" data-w-assistant hidden></section>'+studioNav()+'<div class="mkx-layout"><div class="mkx-scroll" data-w-scroll><div data-w-dock32 hidden></div><div data-w-bulk><input type="search" class="filter32" data-w-filter32 placeholder="'+w("Search measures or formulas","חיפוש מדד או ביטוי")+'" aria-label="'+w("Search","חיפוש")+'">'+
        '<div class="mkb-tools"><div class="mkb-work-bar"><label><input data-w-all type="checkbox"> '+w('Select all','בחירת הכול')+'</label>'+
        '<span data-w-guide></span>'+btn("duplicate",w("Duplicate","שכפל"),false,"copy-plus")+btn("copy",w("Copy","העתק"),false,"copy")+
        btn("tools",w("Find & replace","חיפוש והחלפה"),false,"replace")+btn("paste",w("Paste","הדבק"))+
        btn("clear",w("Clear copy","נקה העתקה"))+'</div><div data-w-note></div>'+
        '<div data-w-search hidden><div data-w-matches role="status"></div><div class="mkb-work-bar">'+
        '<label>'+w("Find","חיפוש")+'<input data-w-find dir="auto" aria-label="'+w("Find literal","חיפוש טקסט")+'" placeholder="'+w("Find in expressions","חיפוש בביטויים")+'" maxlength="500"></label>'+
        '<label>'+w("Replace with","החלפה ב־")+'<input data-w-with dir="auto" aria-label="'+w("Replacement","החלפה")+'" placeholder="'+w("Replace with","החלף ב")+'" maxlength="1000"></label>'+
        btn("replace",w("Replace all","החלף הכול"))+'</div></div></div>'+
        '<div data-w-list></div></div><div data-w-fields hidden></div><div data-w-diff hidden></div></div>'+sampleBox()+'</div><div data-w-menu hidden></div><div class="mkb-work-foot">'+
        '<div role="status" data-w-message></div><div class="mkb-work-bar"><span data-w-state></span>'+btn("discard",w("Discard","מחק טיוטה"))+
        btn("preview",w("Review changes (optional)","סקירת שינויים (לא חובה)"),false,"list-check",true)+
        btn("apply",w("Save changes","שמור שינויים"),true,"check")+'</div></div>';
      init30();
      mountGuided();
      function bind(k,fn){get(k).addEventListener("click",function(){if(allowed()&&!get(k).disabled)fn();});}
      var dock=get("dock32"),imp=dialog.querySelector(".mkb-import");
      if(imp&&!imp.hidden){dock.append(imp);imp.open=true;}
      else dock.textContent=w("Import is unavailable in this app.","הייבוא אינו זמין ביישום זה.");
      events32();bind33();
      bind("discard",function(){get("confirm").hidden=false;get("stay").focus();});
      bind("stay",function(){get("confirm").hidden=true;});
      bind("drop",function(){
        rows=original;undo=[];redo=[];group=null;selected.clear();invalidate();get("confirm").hidden=true;
        get("find").value=get("with").value="";resetPanels();paintCopy=null;tab="measures";get("filter32").value="";render();say("");
      });
      bind("undo",function(){redo.push(rows);rows=undo.pop();group=null;invalidate();render();say("");});
      bind("redo",function(){undo.push(rows);rows=redo.pop();group=null;invalidate();render();say("");});
      bind("tools",function(){searchOpen=!searchOpen;setButtons();if(searchOpen)get("find").focus();});
      get("with").addEventListener("input",setButtons);
      bind("duplicate",function(){append(chosen());});
      bind("copy",function(){
        if(chosen().some(function(r){return r.captionChanged&&((r.name!==""&&!r.name.trim())||!editableCaption(r.def));})){say(w("Check the labels.","בדוק את התוויות."));return;}
        var items=chosen().map(function(r){return {name:r.name,def:JSON.parse(JSON.stringify(r.def))};});
        measureClip={scope:scope,time:Date.now(),entries:items};
        clearTimeout(measureClipTimer);
        measureClipTimer=setTimeout(clearMeasureClip,CLIPBOARD_MS);
        if(measureClipTimer&&measureClipTimer.unref)measureClipTimer.unref();
        setButtons();say(w("Copied for 20 minutes in this app and tab.","הועתק ל־20 דקות ביישום ובלשונית הנוכחיים."));
      });
      bind("clear",function(){clearMeasureClip();setButtons();say("");});
      bind("paste",function(){var items=clip();if(items)append(items);else{setButtons();say(w("Copy expired.","תוקף ההעתקה פג."));}});
      bind("replace",function(){
        var find=get("find").value,value=get("with").value,count=0,tooLong=false;
        if(!find)return;
        var next=rows.map(function(r){
          if(!selected.has(r.key)||r.def.qLibraryId||!formula(r).includes(find))return r;
          var pieces=formula(r).split(find);
          if(formula(r).length+(pieces.length-1)*(value.length-find.length)>24000){tooLong=true;return r;}
          var text=pieces.join(value);
          if(!text.trim()||text===formula(r)){if(!text.trim())tooLong=true;return r;}
          count++;return edit(r,text);
        });
        if(tooLong){say(w("Empty or too long. Nothing changed.","ביטוי ריק או ארוך מדי. לא בוצע שינוי."));return;}
        if(count){commit(next);render();}
        say(w("Formulas changed in draft · ","ביטויים ששונו בטיוטה · ")+count);
      });
      bind("preview",preview);
      bind("apply",function(){
        if(!allowed()||!changed())return;
        try{checkDraft();}catch(e){draftError(e);return;}
        busy=true;setButtons();get("list").setAttribute("inert","");
        say(w("Saving…","שומר…"));
        Promise.resolve().then(function(){return change("batch-plan",{rows:rows,extra32:state32(),axis:axisNow(),tip:currentTip(),previousTip:initialTip,objectLinks:differentLink()?links():undefined,library:bookDirty()?book():undefined});}).catch(function(){return false;}).then(function(ok){
          busy=false;if(!live())return;
          done=!!ok;
          if(!ok)get("list").removeAttribute("inert");
          setButtons();
          say(ok?w("Saved. Refresh before the next edit.","נשמר. רענן לפני העריכה הבאה."):conflict29.has(dialog)?w("Not saved. The object changed. Copy your edits, then reopen to compare.","האובייקט השתנה. העתיקו את השינויים ופתחו מחדש להשוואה."):w("Not saved. Check the current object and permissions.","לא נשמר. בדוק את האובייקט ואת ההרשאות."));
        });
      });
      get("all").addEventListener("change",function(){
        if(!allowed())return;
        selected.clear();if(this.checked)rows.forEach(function(r){selected.add(r.key);});
        work.querySelectorAll("[data-pick]").forEach(function(x){x.checked=get("all").checked;});setButtons();
      });
      get("find").addEventListener("input",function(){if(chosen().some(function(r){return !r.def.qLibraryId;}))searchOpen=true;setButtons();});
      var list=get("list");
      list.addEventListener("change",function(e){
        if(!allowed()||e.target.dataset.pick===undefined)return;
        var key=rows[+e.target.dataset.pick].key;
        if(e.target.checked)selected.add(key);else selected.delete(key);setButtons();
      });
      list.addEventListener("focusout",function(){group=null;});
      list.addEventListener("input",function(e){
        if(!allowed())return;
        if(e.target.dataset.rename!==undefined){
          var pos=Number(e.target.dataset.rename),old=rows[pos],label=e.target.value;
          if(!old||old.def.qLibraryId)return;
          var updated=rows.slice(),def=Object.assign({},old.def,{qDef:Object.assign({},old.def.qDef,{qLabel:label})});
          if(!label&&old.origin!==null&&original[old.origin].def.qDef.qLabel===undefined)delete def.qDef.qLabel;
          updated[pos]=Object.assign({},old,{name:label,def:def,captionChanged:def.qDef.qLabel!==undefined});
          commit(updated,"title"+old.key);return;
        }
        if(e.target.dataset.formula===undefined)return;
        var i=+e.target.dataset.formula,r=rows[i];if(!r||r.def.qLibraryId)return;
        var next=rows.slice();next[i]=edit(r,e.target.value);commit(next,r.key);
      });
      list.addEventListener("click",function(e){
        var button=e.target.closest("button");if(!button||!allowed())return;
        var ds=button.dataset;
        if(ds.more!==undefined){if(menuKey===rows[+ds.more].key)hideMenu();else showMenu(+ds.more);return;}
        if(ds.expand!==undefined){
          var i=+ds.expand,key=rows[i].key,show=!expanded.has(key);
          activeKey=key;if(show)expanded.add(key);else expanded.delete(key);
          list.querySelector('[data-panel="'+i+'"]').hidden=!show;
          list.querySelector('[data-slot="'+i+'"]').setAttribute("data-shown",show?"1":"0");
          button.setAttribute("aria-expanded",String(show));setButtons();
        }
        if(ds.up!==undefined)transfer(+ds.up,+ds.up-1);
        if(ds.down!==undefined)transfer(+ds.down,+ds.down+1);
      });
    }
    function enter(){
      if(!live()||done||active)return;
      if(!get("list"))init();
      if(!changed())tab="measures";
      active=true;home.hidden=true;work.hidden=false;body.scrollTop=0;
      dialog.setAttribute("data-editing","1");
      heading.textContent=w("KPI Manager","ניהול מדדים");
      hint.textContent=w("Save changes applies the entire draft.","שמירת השינויים תחיל את כל השינויים בטיוטה.");
      render();say("");
      get("scope").focus({preventScroll:true});
    }

    dialog.addEventListener("dragstart",function(e){
      var h=e.target.closest&&e.target.closest("[data-grip]");
      if(!h||!live()||busy||done)return;
      drag={index:+h.dataset.grip,work:active};
      if(e.dataTransfer){e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain","");}
    });
    function target(e){
      return drag&&drag.work===active&&e.target.closest&&e.target.closest(active?"[data-slot]":"[data-measure]");
    }
    dialog.addEventListener("dragover",function(e){
      var row=target(e);if(!row)return;
      e.preventDefault();row.setAttribute("data-over","1");
    });
    dialog.addEventListener("dragleave",function(e){var row=target(e);if(row)row.removeAttribute("data-over");});
    function resetDrag(){drag=null;dialog.querySelectorAll("[data-over]").forEach(function(x){x.removeAttribute("data-over");});}
    dialog.addEventListener("dragend",resetDrag);
    dialog.addEventListener("drop",function(e){
      var row=target(e);if(!row)return;
      e.preventDefault();var from=drag.index,to=Number(active?row.dataset.slot:row.dataset.measure);resetDrag();
      if(from===to)return;
      if(!active)enter();transfer(from,to);
    });
    dialog.addEventListener("cancel",function(e){if(!askExit())e.preventDefault();});
    dialog.addEventListener("close",function(){if(active)leave();resetDrag();});
    function selectCard(index){
      var i=rows.findIndex(function(r){return r.origin===index;});
      if(i<0||!allowed())return;
      var r=rows[i];activeKey=r.key;expanded.clear();expanded.add(r.key);tab="measures";group=null;
      render();
      var row=get("list").querySelector('[data-slot="'+i+'"]');
      if(row){
        row.scrollIntoView({block:"nearest"});
        var input=row.querySelector("[data-rename]")||row.querySelector("[data-formula]")||row.querySelector("[data-expand]");
        if(input)input.focus({preventScroll:true});
      }
    }
    return {enter:enter,page:goPage,addImport32:addImport32,current33:function(){return rows.map(r=>r.def);},selectCard:selectCard,wizard:function(){open27("new");},objectNavigation:function(){linkMode("object");},dismiss:function(){if(work.getAttribute("data-quick")==="1"){leave27();return true;}if(completion){hideCompletion();return true;}if(menuKey===null)return false;var last=menuButton;hideMenu();if(last)last.focus();return true;},exit:askExit,active:function(){return active;},busy:function(){return busy;}};
  }
  // Fetch sheet metadata on demand. No requests while typing or in analysis.
    function readSheetList(app){
      return new Promise(function(resolve,reject){
        var settled=false,disconnected=false;
        var timeout=setTimeout(function(){settled=true;reject(Error("timeout"));},12000);
        function finish(reply){
          var list=reply&&reply.qAppObjectList, id=objectKey(reply);
          if(list&&id&&!disconnected){
            disconnected=true;try{Promise.resolve(app.destroySessionObject(id)).catch(function(){});}catch(e){}
          }
          if(settled||!list)return;
          settled=true;clearTimeout(timeout);
          if(!Array.isArray(list.qItems))return reject(Error("list"));
          resolve(list.qItems.filter(function(it){return !!safeSheetId(objectKey(it));}));
        }
        try{
          Promise.resolve(app.getAppObjectList("sheet",finish)).then(function(v){
            if(v)finish(v.layout||v);
          },function(e){clearTimeout(timeout);settled=true;reject(e);});
        }catch(e){clearTimeout(timeout);reject(e);}
      });
    }
  function mountChartFinder(section,app,dialog,live,selfId,choose,heb){
    var launch=section.querySelector("[data-find-charts]");
    if(!launch||typeof app.getAppObjectList!=="function"||typeof app.destroySessionObject!=="function"||
       typeof app.getObjectProperties!=="function")return;
    launch.hidden=false;
    var panel=section.querySelector(".mkb-finder"),job=0,found=[],sheets=[],timer=null,selectedSheet="";
    function w(en,he){return heb?he:en;}
    function valid(id){return typeof id==="string"&&/^[a-z0-9_-]{1,128}$/.test(id);}
    function field(k){return panel.querySelector("[data-f-"+k+"]");}
    function stop(){job++;clearTimeout(timer);found=[];panel.hidden=true;}
    function active(id){return id===job&&live()&&!panel.hidden&&section.open&&dialog.open;}
    function props(m){return m&&(m.properties||m.qProp||m);}
    function show(){
      var q=field("query").value.trim().toLocaleLowerCase();
      field("results").innerHTML=found.map(function(item,i){
        if((item.title+" "+item.type+" "+item.id).toLocaleLowerCase().indexOf(q)<0)return "";
        return '<button type="button" class="mkb-source" data-source="'+i+'"><bdi>'+esc(item.title)+'</bdi><small dir="ltr">'+
          esc(item.type+" · "+item.id+(item.state==="$"?"":" · "+item.state))+'</small></button>';
      }).join("")||'<span>'+w("No matching charts","אין תרשימים מתאימים")+'</span>';
    }
    function read(id){
      return new Promise(function(resolve,reject){
        var t=setTimeout(function(){reject(Error("timeout"));},8000);
        Promise.resolve().then(function(){return app.getObjectProperties(id);}).then(function(x){
          clearTimeout(t);resolve(props(x));
        },function(e){clearTimeout(t);reject(e);});
      });
    }
    function loadSheet(){
      var id=++job, item=sheets[Number(field("sheet").value)];
      found=[];field("batch").hidden=true;field("results").textContent="";field("query").value="";
      if(!item||!field("sheet").value){field("status").textContent="";return;}
      selectedSheet=objectKey(item);
      field("status").textContent=w("Reading chart titles…","טוען כותרות…");
      var source=item.qData&&Array.isArray(item.qData.cells)&&item.qData.cells.length?Promise.resolve(item.qData):read(selectedSheet);
      source.then(function(sheet){
        if(!active(id))return;
        var cells=sheet&&sheet.cells;
        if(!Array.isArray(cells))throw Error("cells");
        var seen=new Set([selfId,selectedSheet]),ids=[],limited=false;
        function enqueue(cell,depth){
          var node=cell&&cell.qProperty||cell,info=node&&node.qInfo;
          var key=typeof node==="string"?node:node&&(node.refId||node.objectId||node.qId||info&&info.qId||node.name||node.id||node.cId);
          if(!valid(key)||seen.has(key))return;
          if(depth>5||ids.length>=60){limited=true;return;}
          seen.add(key);ids.push({id:key,depth:depth});
        }
        cells.forEach(function(x){enqueue(x,0);});
        var pos=0,failed=0;
        function worker(){
          if(!active(id)||pos>=ids.length)return Promise.resolve();
          var task=ids[pos++],key=task.id;
          return read(key).then(function(obj){
            if(!active(id)||!obj)return;
            var cube=obj.qHyperCubeDef,type=obj.visualization||obj.qInfo&&obj.qInfo.qType||"";
            if(!cube&&obj.qExtendsId)enqueue(obj.qExtendsId,task.depth+1);
            if(!cube||/container|layout|tabs/i.test(type)){
              [obj.cells,obj.children,obj.qChildren,obj.tabs,obj.childList,obj.qChildList&&obj.qChildList.qItems,
               obj.container&&obj.container.children,obj.props&&obj.props.children].forEach(function(group){
                if(Array.isArray(group))group.forEach(function(child){enqueue(child,task.depth+1);});
              });
            }
            if(!cube||!Array.isArray(cube.qMeasures)||!cube.qMeasures.length)return;
            var title=[obj.title,obj.qMetaDef&&obj.qMetaDef.title,obj.qMeta&&obj.qMeta.title,cube.qMeasures[0]&&cube.qMeasures[0].qDef&&cube.qMeasures[0].qDef.qLabel]
              .find(function(t){return typeof t==="string"&&t.trim()&&t[0]!=="=";});
            var state=cube.qStateName||obj.qStateName||"$";
            found.push({title:title||key,type:type,id:key,state:state,native:type==="kpi"&&cube.qMeasures.length<=2?objectCandidates(obj,key,selfId):null});
          }).catch(function(){failed++;}).then(worker);
        }
        return Promise.all([worker(),worker(),worker()]).then(function(){
          if(!active(id))return;
          found.sort(function(a,b){return a.title.localeCompare(b.title);});
          var n=found.filter(function(f){return f.native;}).length;
          field("batch").hidden=!n;
          field("batch").textContent=w("Review all native KPIs · ","תצוגה מקדימה של כל מדדי ה־KPI · ")+n;
          field("status").textContent=found.length+w(" charts · checked "," תרשימים · נבדקו ")+pos+" / "+ids.length+
            (limited?w(" · Scan limit reached"," · הגעתם למגבלת הסריקה"):"")+
            (failed?w(" · unavailable "," · לא זמינים ")+failed:"");
          show();
        });
      }).catch(function(){if(active(id))field("status").textContent=w("Sheet unavailable. Use the chart ID.","הגיליון אינו זמין. הזן מזהה תרשים.");});
    }
    launch.addEventListener("click",function(){
      if(!live())return;
      if(!panel.hidden){stop();return;}
      var id=++job;panel.hidden=false;
      panel.innerHTML='<div class="mkb-work-bar"><select data-f-sheet aria-label="'+w("Sheet","גיליון")+'"></select>'+
        '<input type="search" data-f-query aria-label="'+w("Chart name","שם תרשים")+'" placeholder="'+w("Chart title, type or ID","כותרת, סוג או מזהה")+'"></div>'+
        '<div data-f-status role="status"></div><button type="button" class="mkb-edit mkb-primary" data-f-batch hidden></button><div data-f-results></div>';
      field("status").textContent=w("Loading sheets…","טוען גיליונות…");
      field("sheet").disabled=true;
      field("batch").addEventListener("click",function(){
        if(!live()||panel.hidden)return;
        var entries=[];
        found.forEach(function(item){
          var source=item.native;if(!source)return;
          var lines=source.pair?[{def:source.pair,label:item.title,detail:w("Two values on one card","שני ערכים בכרטיס אחד")}]:source.items;
          lines.forEach(function(line){
            if(!line.def)return;
            entries.push({def:line.def,label:item.title+(line.label&&line.label!==item.title?" · "+line.label:""),detail:line.detail,state:item.state});
          });
        });
        if(!entries.length){field("status").textContent=w("No supported KPI.","אין מדד נתמך.");return;}
        stop();choose("","batch",{count:entries.length,items:entries});
      });
      field("query").addEventListener("input",show);
      field("results").addEventListener("click",function(e){
        var b=e.target.closest("[data-source]"),row=b&&found[Number(b.dataset.source)];
        if(!live()||!row)return;
        stop();choose(row.id,row.type==="qlik-multi-kpi"?"legacy":"object");
      });
      readSheetList(app).then(function(result){
        if(!active(id))return;
        sheets=result;
        var select=field("sheet");
        select.innerHTML='<option value="">'+w("Choose sheet","בחר גיליון")+'</option>'+sheets.map(function(s,i){
          return '<option value="'+i+'">'+esc(s.qMeta&&s.qMeta.title||s.qData&&s.qData.title||objectKey(s))+'</option>';
        }).join("");
        select.disabled=false;select.addEventListener("change",loadSheet);
        field("status").textContent=w("Choose a sheet to search its charts.","בחר גיליון לחיפוש תרשימים.");
      }).catch(function(){if(active(id))field("status").textContent=w("Sheet list unavailable. Use the chart ID.","לא ניתן לטעון גיליונות. הזן מזהה תרשים.");});
    });
    dialog.addEventListener("close",stop);
    section.addEventListener("toggle",function(){if(!section.open)stop();});
  }
  function setImportUI(dialog,self,expected,layout,current,heb,change,liveRows){
    var section=dialog.querySelector(".mkb-import");
    if(!section||!qlik||typeof qlik.currApp!=="function")return;
    var input=section.querySelector("[data-import-id]"), preview=section.querySelector("[data-import-preview]"),
      master=section.querySelector("[data-import-master]"), apply=section.querySelector("[data-import-apply]"),
      list=section.querySelector("[data-import-list]"), status=section.querySelector("[data-import-status]"),
      filter=section.querySelector("[data-import-filter]"), legacy=section.querySelector("[data-import-legacy]"),
      legacyPanel=section.querySelector("[data-legacy-options]"), legacyDim=section.querySelector("[data-legacy-dim]"),
      legacyCss=section.querySelector("[data-legacy-css]"), legacyCssText=section.querySelector("[data-legacy-css-preview]"),
      legacyReport=section.querySelector("[data-legacy-report]");
    if(!input||!preview||!master||!apply||!list||!status||!filter)return;
    var app;
    try{app=qlik.currApp(self);}catch(error){return;}
    if(!app)return;
    section.hidden=false;
    preview.disabled=typeof app.getObjectProperties!=="function";
    if(legacy)legacy.disabled=preview.disabled;
    master.disabled=typeof app.getList!=="function"||typeof app.destroySessionObject!=="function";
    var jump=dialog.querySelector("[data-import-jump]");
    if(jump&&typeof app.getObjectProperties==="function"){
      jump.hidden=false;
      jump.addEventListener("click",function(){
        if(!live())return;
        section.open=true;
        if(section.scrollIntoView)section.scrollIntoView({block:"start"});
        var finder=section.querySelector("[data-find-charts]");
        if(finder&&!finder.hidden){var panel=section.querySelector(".mkb-finder");if(panel&&panel.hidden)finder.click();finder.focus();}
        else input.focus();
      });
    }
    var epoch=0, candidates=[], busy=false, legacyPlan=null, nativePair=null,masterCatalog33=null,masterHeld33=new Set();
    var pairOption=section.querySelector("[data-native-pair]"),pairWrap=section.querySelector("[data-native-pair-wrap]");
    var cube=expected&&expected.qHyperCubeDef, existing=cube&&cube.qMeasures||[];
    var capacity=Math.max(0,MAX_MEASURES-existing.length);
    if(!capacity){
      preview.disabled=true; master.disabled=true; input.disabled=true;if(legacy)legacy.disabled=true;
      status.textContent=heb?"הגעת למגבלה של 12 מדדים.":"This object already has 12 measures.";
      return;
    }
    var selfId=(layout.qInfo&&layout.qInfo.qId)||(expected.qInfo&&expected.qInfo.qId);
    function live(){return current()&&dialog.open&&mode(self)==="edit";}
    function checked(){return Array.from(list.querySelectorAll('input[type="checkbox"]:checked'));}
    function controls(){
      var chosen=checked();
      if(pairOption&&pairOption.checked&&nativePair){
        apply.disabled=busy||capacity<1;
        pairOption.disabled=busy;
        apply.textContent=heb?"הוסף כרטיס דו־ערכי":"Add one card with two values";
        list.querySelectorAll('input[type="checkbox"]').forEach(function(cb){cb.disabled=true;});
        return;
      }
      if(pairOption)pairOption.disabled=busy;
      apply.disabled=busy||!chosen.length||chosen.length>capacity;
      apply.textContent=(heb?"הוסף ":"Add ")+chosen.length+(heb?" מדדים":" measures");
      Array.from(list.querySelectorAll('input[type="checkbox"]')).forEach(function(cb){
        cb.disabled=cb.dataset.blocked==="1" || busy || (!cb.checked&&chosen.length>=capacity);
      });
    }
    function reset(){
      masterCatalog33=null;masterHeld33.clear();nativePair=null;
      if(pairOption)pairOption.checked=false;
      if(pairWrap)pairWrap.hidden=true;
      candidates=[];legacyPlan=null;list.textContent="";filter.value="";filter.hidden=true;
      if(legacyPanel)legacyPanel.hidden=true;
      if(legacyDim)legacyDim.checked=false;
      if(legacyCss)legacyCss.checked=false;
      controls();
    }
    function invalidate(){epoch++;busy=false;reset();status.textContent="";}
    function fill(result,kind){
      if(liveRows){existing=liveRows();capacity=Math.max(0,MAX_MEASURES-existing.length);}
      var keys=new Set(existing.map(measureKey).filter(Boolean));
      if(kind==="master"&&result.items.length>MAX_CANDIDATES){
        masterCatalog33=result.items;
        const q=filter.value.trim().toLocaleLowerCase();
        candidates=masterCatalog33.filter(e=>masterHeld33.has(e.def.qLibraryId)||!q||String(e.label+" "+e.def.qLibraryId).toLocaleLowerCase().includes(q))
          .sort((a,b)=>Number(masterHeld33.has(b.def.qLibraryId))-Number(masterHeld33.has(a.def.qLibraryId))).slice(0,MAX_CANDIDATES);
      }else candidates=result.items;
      if(pairWrap&&pairOption&&result.native&&result.pair&&!keys.has(measureKey(result.pair))){
        nativePair=result.pair;pairWrap.hidden=false;
      }
      candidates.forEach(function(entry,index){
        var key=measureKey(entry.def), duplicate=key&&keys.has(key);
        if(key)keys.add(key);
        var entryRow=document.createElement("label"), checkbox=document.createElement("input"), title=document.createElement("span");
        entryRow.className="mkb-import-row";
        entryRow.dataset.label=String(entry.label||"").slice(0,350).toLocaleLowerCase();
        checkbox.type="checkbox";checkbox.value=index;
        checkbox.dataset.blocked=(!key||duplicate||!capacity)?"1":"0";
        checkbox.disabled=checkbox.dataset.blocked==="1";
        checkbox.checked=!!(masterCatalog33&&!checkbox.disabled&&masterHeld33.has(entry.def.qLibraryId));
        title.dir="auto";title.textContent=String(entry.label||"#"+(index+1)).slice(0,350);
        entryRow.append(checkbox,title);
        var detail=document.createElement("small");
        detail.dir="auto";
        if(!key)detail.textContent=heb?"לא נתמך":"Unsupported";
        else if(duplicate)detail.textContent=heb?"כבר קיים":"Duplicate";
        else if(entry.def.qLibraryId)detail.textContent=heb?"מדד מאסטר מקושר":"Linked master measure";
        else detail.textContent=String(entry.detail||"").slice(0,220);
        entryRow.append(detail);
        list.append(entryRow);
      });
      filter.hidden=!candidates.length&&!masterCatalog33;
      if(kind==="legacy"&&result.legacy&&legacyPanel&&legacyDim&&legacyCss&&legacyCssText&&legacyReport){
        legacyPlan=result.legacy;legacyPanel.hidden=false;
        var canDim=!!legacyPlan.dim&&Array.isArray(cube.qDimensions)&&cube.qDimensions.length===0;
        var canCss=!!legacyPlan.css&&!(expected.props&&String(expected.props.mkpCss||"").trim());
        legacyDim.disabled=!canDim;legacyCss.disabled=!canCss;
        legacyCssText.textContent=legacyPlan.css;
        legacyCssText.hidden=!legacyPlan.css;
        var dimensionMessage=!legacyPlan.dimCount?
          (heb?"אין ממד במקור.":"No source dimension."):
          canDim?(heb?"ניתן להעתיק ממד אחד.":"One source dimension can be copied."):
          (heb?"הממד לא יחליף ממד קיים; מבנה מורכב נשאר במקור.":"Existing or complex dimensions are not replaced.");
        var cssMessage=legacyPlan.skippedCss?(heb?"CSS לא תואם דולג.":"Unsupported CSS was skipped."):
          !legacyPlan.css?(heb?"לא נמצא CSS פשוט להעתקה.":"No supported plain CSS declarations found."):"";
        if(legacyPlan.css&&!canCss)cssMessage=heb?"עיצוב קיים נשמר.":"Existing destination CSS is retained.";
        legacyReport.textContent=[dimensionMessage,cssMessage,
          (heb?"תרשימים מוטמעים וכללי צבע אינם מועברים.":"Embedded charts and legacy conditional formatting are not copied."),
          (legacyPlan.hasConditions?(heb?"יש לבדוק תנאים ומצב בחירה במקור.":"Verify source calculation conditions or alternate state."):"")].filter(Boolean).join(" ");
      }
      status.textContent=(heb?"קיבולת פנויה: ":"Available slots: ")+capacity+". "+(heb?"באפשרותך לבחור מדדים. ":"Select the measures to add. ")+
        (result.count>candidates.length?(heb?"עד 250 בתצוגה. החיפוש בכל הרשימה. ":"Up to 250 shown. Search all items. "):"")+
        (kind==="object"? (heb?"נוסחאות בלבד. מאפייני התרשים אינם מועתקים.":"Chart layout and conditions are not copied."):"");
      var dest30=expected.qHyperCubeDef.qStateName||expected.qStateName||"$";
      var other30=Array.from(new Set([result.state].concat(candidates.map(function(e){return e.state;})).filter(function(s){return s&&s!==dest30;})));
      var warning30=other30.length?(heb?" מצב הבחירה של היעד יישמר. בדקו את החישובים לאחר הייבוא. ":" Destination selection state retained. Check calculations after import. ")+other30.join(", ")+" → "+dest30:"";
      status.textContent+=warning30;
      if(kind==="object"&&result.native&&result.count===2&&!result.pair)status.textContent+=heb?
        " ערך שני מסוג מאסטר ניתן לייבא כמדד נפרד כדי לשמור על הקישור.":" A linked second master measure can be imported separately to preserve its link.";
      controls();return warning30;
    }
    function request(kind){
      if(liveRows)capacity=Math.max(0,MAX_MEASURES-liveRows().length);
      if(!capacity){status.textContent=heb?"הגעת למגבלה של 12 מדדים.":"Limit of 12 measures.";return;}
      if(!live()||busy)return;
      var id=input.value.trim(), token=++epoch;
      reset();
      if((kind==="object"||kind==="legacy")&&(!/^[a-z0-9_-]{1,128}$/i.test(id)||id===selfId)){
        status.textContent=heb?"הזן מזהה של תרשים אחר באפליקציה.":"Enter the ID of another chart in this app.";return;
      }
      status.textContent=heb?"טוען תצוגה מקדימה…":"Loading preview…";
      // Lookups never write properties; only the dedicated Add button can.
      Promise.resolve().then(function(){
        return kind==="master"?oneMasterList(app):Promise.resolve(app.getObjectProperties(id)).then(function(m){
          return kind==="legacy"?legacyCandidates(m,id,selfId):objectCandidates(m,id,selfId);
        });
      }).then(function(result){
        if(!live()||token!==epoch)return;
        fill(result,kind);
      }).catch(function(error){
        if(live()&&token===epoch)status.textContent=error&&error.message==="not-legacy"?
          (heb?"התרשים אינו Multi KPI ישן.":"This is not a legacy Qlik Multi KPI object."):
          (heb?"המקור לא נטען או שאין בו מדדים נתמכים.":"Source unavailable or no supported measures found.");
      });
    }
    mountChartFinder(section,app,dialog,live,selfId,function(id,kind,batch){
      if(!live()||busy)return;
      invalidate();input.value=id;
      if(batch&&kind==="batch"){
        var stateWarning=fill(batch,kind);
        var remaining=capacity;
        list.querySelectorAll('input[type="checkbox"]').forEach(function(cb){if(cb.dataset.blocked!=="1"&&remaining>0){cb.checked=true;remaining--;}});
        controls();
        status.textContent=(heb?"בדקו את הרשימה לפני ההוספה. מדדים כפולים לא נבחרו. מקום פנוי: ":"Review before adding. Duplicates are skipped. Free slots: ")+capacity+
          (heb?". מקור עם שני ערכים מקומיים יוצג בכרטיס אחד.":". Compatible pairs use one card. Source charts stay unchanged.");
        if(stateWarning)status.textContent+=stateWarning;
        return;
      }
      request(kind);
    },heb);
    input.addEventListener("input",invalidate);
    dialog.addEventListener("close",invalidate);
    preview.addEventListener("click",function(e){e.stopPropagation();request("object");});
    master.addEventListener("click",function(e){e.stopPropagation();request("master");});
    if(legacy)legacy.addEventListener("click",function(e){e.stopPropagation();request("legacy");});
    input.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();e.stopPropagation();request("object");}});
    filter.addEventListener("input",function(){
      var q=filter.value.trim().toLocaleLowerCase();
      if(masterCatalog33){
        masterHeld33=new Set(checked().map(cb=>candidates[Number(cb.value)].def.qLibraryId));
        list.textContent="";fill({count:masterCatalog33.length,items:masterCatalog33},"master");return;
      }
      list.querySelectorAll(".mkb-import-row").forEach(function(r){r.hidden=r.dataset.label.indexOf(q)<0;});
    });
    list.addEventListener("change",controls);
    if(pairOption)pairOption.addEventListener("change",controls);
    apply.addEventListener("click",function(e){
      e.stopPropagation();
      if(!live()||busy||apply.disabled)return;
      var selected=pairOption&&pairOption.checked&&nativePair?[nativePair]:checked().map(function(cb){return candidates[Number(cb.value)]&&candidates[Number(cb.value)].def;}).filter(Boolean);
      if(!selected.length||selected.length>capacity)return;
      busy=true; controls();
      var plan=legacyPlan?{measures:selected,
        dim:legacyDim&&!legacyDim.disabled&&legacyDim.checked?legacyPlan.dim:null,
        css:legacyCss&&!legacyCss.disabled&&legacyCss.checked?legacyPlan.css:""}:null;
      Promise.resolve(change(plan?"legacy-import":"import",plan||selected,new Map(candidates.filter(x=>x.def&&x.def.qLibraryId).map(x=>[x.def.qLibraryId,x.label])))).then(function(ok){
        busy=false;
        if(live()){
          if(ok){invalidate();status.textContent=heb?"נוסף לטיוטה.":"Added to draft.";}
          else controls();
        }
      },function(){busy=false;if(live())controls();});
    });
  }
  function compatibleLayout(layout,props,temporary){
    var cube=props&&props.qHyperCubeDef,hc=layout&&layout.qHyperCube;
    var id=objectKey(layout),saved=objectKey(props);
    if(!cube||!hc||(id&&saved&&id!==saved))return false;
    function matches(items,infos,measure){
      if(!Array.isArray(items)||!Array.isArray(infos)||items.length!==infos.length)return false;
      return items.every(function(item,i){
        var info=infos[i];if(!item||!info)return false;
        var key=clientId(item), shown=info.cId||clientId(info);
        if(key&&shown&&key!==shown)return false;
        if(temporary&&measure&&items.length>1){
          if(key&&items.filter(function(x){return clientId(x)===key;}).length!==1)return false;
          if(!(key&&shown)&&!(item.qLibraryId&&info.qLibraryId===item.qLibraryId)){
            var l=item.qDef&&item.qDef.qLabel;
            if(!l||typeof l!=="string"||!l.trim()||item.qDef.qLabelExpression||l.trim()!==info.qFallbackTitle||
               items.filter(function(x){return x&&x.qDef&&String(x.qDef.qLabel||"").trim()===l.trim();}).length!==1)return false;
          }
        }
        if(info.qLibraryId&&info.qLibraryId!==item.qLibraryId)return false;
        if(key&&shown&&items.filter(function(x){return clientId(x)===key;}).length===1)return true;
        var def=item.qDef||{},label=def.qLabel;
        if(measure&&!item.qLibraryId&&!def.qLabelExpression&&typeof label==="string"&&
           label.trim()&&label.trim()[0]!=="="&&label.indexOf("$(")<0&&info.qFallbackTitle&&
           label.trim()!==String(info.qFallbackTitle).trim())return false;
        return true;
      });
    }
    return matches(cube.qMeasures,hc.qMeasureInfo,true)&&
      (temporary?Array.isArray(cube.qDimensions)&&cube.qDimensions.length===1&&hc.qDimensionInfo&&hc.qDimensionInfo.length===1:matches(cube.qDimensions,hc.qDimensionInfo,false));
  }
  function extendColumns(cube,prev,patches,command,index){
    if(["duplicate","import","legacy-import"].indexOf(command)<0)return;
    var n=cube.qMeasures.length+cube.qDimensions.length, cols=cube.qColumnOrder;
    if((cube.qMode&&cube.qMode!=="S")||cube.qMode!==prev.qMode||
       JSON.stringify(cols)!==JSON.stringify(prev.qColumnOrder)||
       JSON.stringify(cube.qInterColumnSortOrder)!==JSON.stringify(prev.qInterColumnSortOrder))throw Error("Column order changed");
    if(cols==null||Array.isArray(cols)&&!cols.length)return;
    if(!Array.isArray(cols)||cols.length!==n||cols.some(function(k,i){return k!==i;}))throw Error("Custom column order");
    var added=command==="duplicate"?1:command==="import"?index.length:index.measures.length+(index.dim?1:0);
    patches.push(patch("/qHyperCubeDef/qColumnOrder",Array.from({length:n+added},function(_,i){return i;})));
  }
  function runManager(self,host,$element,command,index,expected,current,heb){
    var api=self.backendApi;
    if(mode(self)!=="edit" || !current() || editingLocks.has(host) ||
       !api || typeof api.applyPatches!=="function" || typeof api.getProperties!=="function")return;
    if(host.querySelector)conflict29.delete(host.querySelector(".mkb-modal"));
    editingLocks.add(host);
    function tell(msg){var status=$element.find(".mkb-edit-status");if(status&&typeof status.text==="function")status.text(msg);}
    var verified = false;
    return Promise.resolve().then(function(){return api.getProperties();}).then(function(props){
      if(!current() || mode(self)!=="edit")return;
      var cube=props&&props.qHyperCubeDef;
      if(!cube || !Array.isArray(cube.qMeasures) || !Array.isArray(cube.qDimensions))throw Error("Unavailable");
      var prev=expected&&expected.qHyperCubeDef;
      if(objectKey(expected)&&objectKey(props)!==objectKey(expected))throw Error("Object changed");
      if(!prev || JSON.stringify(cube.qMeasures)!==JSON.stringify(prev.qMeasures) ||
         JSON.stringify(cube.qDimensions)!==JSON.stringify(prev.qDimensions))throw Error("Object changed");
      if(expected.qStateName!==props.qStateName||["qStateName","qInterColumnSortOrder","qColumnOrder","qMode","qCalcCondition","qCalcCond","qContextSetExpression","qSuppressZero"].some(function(k){
        return JSON.stringify(cube[k])!==JSON.stringify(prev[k]);
      }))throw Error("Object changed");
      var patches=[], root="/qHyperCubeDef", settings=props.props||{}, presets=Array.isArray(settings.mkpDimPresets)?settings.mkpDimPresets.slice():[];
      if(command==="batch-plan"){
        if(index.extra32&&index.extra32.repair){
          patches=identityFixes(cube);if(!patches.length)throw Error("No repair needed");
        }else{
        if(index.extra32&&index.extra32.dimension&&!sameStudioObject(settings.mkpDimPresets,(expected.props||{}).mkpDimPresets))throw Error("Object changed");
        patches=batchPatches(cube,prev,index.rows,Object.keys(index.extra32||{}).length>0||index.tip!==index.previousTip||index.library!==undefined||index.objectLinks!==undefined);
        quickAxis(cube,index,patches);
        designPatch(settings,expected.props||{},index,patches,!!props.props);
        }
      }else if(command==="duplicate"){
        if(cube.qMeasures.length>=12 || !Number.isInteger(index) || !cube.qMeasures[index])throw Error("Limit");
        var measures=cube.qMeasures.slice(); measures.push(cloneDef(measures[index],measures,index,cube));
        patches.push(patch(root+"/qMeasures",measures));
        if(Array.isArray(cube.qInterColumnSortOrder) && cube.qInterColumnSortOrder.length===cube.qDimensions.length+cube.qMeasures.length){
          patches.push(patch(root+"/qInterColumnSortOrder",cube.qInterColumnSortOrder.concat(cube.qDimensions.length+cube.qMeasures.length)));
        }
      }else if(command==="move-up"||command==="move-down"){
        if(JSON.stringify(cube.qInterColumnSortOrder)!==JSON.stringify(prev.qInterColumnSortOrder)||
           JSON.stringify(cube.qColumnOrder)!==JSON.stringify(prev.qColumnOrder)||cube.qMode!==prev.qMode)throw Error("Column order changed");
        patches=orderPatches(cube,index,index+(command==="move-up"?-1:1));
      }else if(command==="batch-style"){
        if(!index)throw Error("Invalid batch");
        patches=stylePatches(cube,index.targets,index.style);
        if(!patches.length){verified=true;return;}
      }else if(command==="repair-ids"){
        patches=identityFixes(cube);
        if(!patches.length)return;
      }else if(command==="icon"){
        if(!index||!Number.isInteger(index.index)||cleanIcon(index.value)===null)throw Error("Invalid icon");
        if(index.index===-1){
          var expectedIcon=expected.props&&expected.props.mkpCatalogIcon;
          if(settings.mkpCatalogIcon!==expectedIcon)throw Error("Icon changed");
          if(!props.props)patches.push(patch("/props",{mkpCatalogIcon:index.value},"add"));
          else patches.push(patch("/props/mkpCatalogIcon",index.value,settings.mkpCatalogIcon===undefined?"add":"replace"));
        }else{
          if(index.index<0||index.index>=cube.qMeasures.length||!cube.qMeasures[index.index])throw Error("Unknown measure");
          var selected=cube.qMeasures[index.index], prefix=root+"/qMeasures/"+index.index+"/qDef";
          if(!selected.qDef)patches.push(patch(prefix,{mkpCatalogIcon:index.value},"add"));
          else patches.push(patch(prefix+"/mkpCatalogIcon",index.value,selected.qDef.mkpCatalogIcon===undefined?"add":"replace"));
        }
      }else if(command==="style"){
        if(!index||!Number.isInteger(index.index)||typeof index.css!=="string"||
           parseStudio(index.css).problems.length)throw Error("Invalid style");
        var css=rulesText(parseStudio(index.css).rules,"\n");
        if(index.index===-1){
          var oldSettings=expected.props||{};
          if(settings.mkpCss!==oldSettings.mkpCss||settings.mkpPreset!==oldSettings.mkpPreset)throw Error("Style changed");
          if(!Object.prototype.hasOwnProperty.call(PRESETS,index.theme))throw Error("Unknown theme");
          if(!props.props)patches.push(patch("/props",{mkpCss:css,mkpPreset:index.theme},"add"));
          else{
            patches.push(patch("/props/mkpCss",css,settings.mkpCss===undefined?"add":"replace"));
            patches.push(patch("/props/mkpPreset",index.theme,settings.mkpPreset===undefined?"add":"replace"));
          }
        }else{
          if(index.index<0||index.index>=cube.qMeasures.length)throw Error("Unknown measure");
          var pick=cube.qMeasures[index.index], base=root+"/qMeasures/"+index.index+"/qDef";
          if(!pick)throw Error("Unknown measure");
          if(!pick.qDef)patches.push(patch(base,{mkpMeasureCss:css},"add"));
          else patches.push(patch(base+"/mkpMeasureCss",css,pick.qDef.mkpMeasureCss===undefined?"add":"replace"));
        }
      }else if(command==="legacy-import"){
        if(!index||!Array.isArray(index.measures)||!index.measures.length||
           cube.qMeasures.length+index.measures.length>MAX_MEASURES)throw Error("Limit");
        var importedLegacy=cube.qMeasures.slice(), legacyKeys=new Set(importedLegacy.map(measureKey).filter(Boolean));
        var dim=index.dim?portableLegacyDimension(index.dim):null, shift=dim?1:0;
        if(index.dim&&(!dim||cube.qDimensions.length))throw Error("Dimension conflict");
        if(dim){
          dim=cloneDef(dim,cube.qMeasures,0,cube);
          patches.push(patch(root+"/qDimensions",[dim]));
        }
        index.measures.forEach(function(raw,i){
          var def=portableMeasure(raw,false),key=measureKey(def);
          if(!key||legacyKeys.has(key))throw Error("Duplicate");
          legacyKeys.add(key);
          importedLegacy.push(cloneDef(def,importedLegacy,i,{qDimensions:dim?[dim]:cube.qDimensions}));
        });
        patches.push(patch(root+"/qMeasures",importedLegacy));
        var previousOrder=cube.qInterColumnSortOrder, beforeCount=cube.qDimensions.length+cube.qMeasures.length;
        if(Array.isArray(previousOrder)&&previousOrder.length===beforeCount){
          var migratedOrder=previousOrder.map(function(k){return k+shift;});
          if(shift)migratedOrder.unshift(0);
          patches.push(patch(root+"/qInterColumnSortOrder",migratedOrder.concat(index.measures.map(function(_,i){return beforeCount+shift+i;}))));
        }
        if(index.css){
          if(typeof index.css!=="string"||parseStudio(index.css).problems.length||
             String(settings.mkpCss||"").trim()||
             settings.mkpCss!==(expected.props&&expected.props.mkpCss))throw Error("Style conflict");
          var migratedCss=rulesText(parseStudio(index.css).rules,"\n");
          if(!props.props)patches.push(patch("/props",{mkpCss:migratedCss},"add"));
          else patches.push(patch("/props/mkpCss",migratedCss,settings.mkpCss===undefined?"add":"replace"));
        }
      }else if(command==="import"){
        if(!Array.isArray(index)||!index.length||cube.qMeasures.length+index.length>MAX_MEASURES)throw Error("Limit");
        var imported=cube.qMeasures.slice(), keys=new Set(imported.map(measureKey).filter(Boolean));
        index.forEach(function(raw,i){
          var def=portableMeasure(raw,true), key=measureKey(def);
          if(!key||keys.has(key))throw Error("Duplicate");
          keys.add(key);
          imported.push(cloneDef(def,imported,cube.qMeasures.length+i,cube));
        });
        patches.push(patch(root+"/qMeasures",imported));
        var sort=cube.qInterColumnSortOrder, first=cube.qDimensions.length+cube.qMeasures.length;
        if(Array.isArray(sort)&&sort.length===first){
          patches.push(patch(root+"/qInterColumnSortOrder",sort.concat(index.map(function(_,i){return first+i;}))));
        }
      }else if(command==="save-dimension" || command==="activate-dimension"){
        var pprev=prev&&expected.props&&expected.props.mkpDimPresets;
        if(JSON.stringify(presets)!==JSON.stringify(Array.isArray(pprev)?pprev:[]))throw Error("Object changed");
        if(command==="save-dimension"){
          if(!cube.qDimensions[0] || presets.length>=8)throw Error("Limit");
          presets.push(cube.qDimensions[0]);
        }else{
          if(!Number.isInteger(index)||!presets[index]||cube.qDimensions.length!==1)throw Error("Unavailable");
          var old=cube.qDimensions[0], replacement=presets[index], cid=clientId(replacement);
          if(!cid||cube.qMeasures.some(function(m){return clientId(m)===cid;})){
            replacement=cloneDef(replacement,cube.qMeasures,index,{qDimensions:cube.qDimensions});
          }
          patches.push(patch(root+"/qDimensions",[replacement]));presets[index]=old;
        }
        if(!props.props)patches.push(patch("/props",{mkpDimPresets:presets},"add"));
        else patches.push(patch("/props/mkpDimPresets",presets,settings.mkpDimPresets===undefined?"add":"replace"));
      }else return;
      extendColumns(cube,prev,patches,command,index);
      if(!current()||mode(self)!=="edit")return false;
      recentProperties.delete(host);
      return Promise.resolve(api.applyPatches(patches,false)).then(function(){verified=true;refreshEditorAfterSave(host);});
    }).then(function(){if(verified&&current())tell(heb?"נשמר":"Saved");},function(err){
      if(current()&&err&&/^[A-Za-z ]+ changed$/.test(err.message)){
        var dlg29=host.querySelector&&host.querySelector(".mkb-modal");if(dlg29)conflict29.add(dlg29);tell(heb?"האובייקט השתנה. השינויים לא נשמרו.":"Not saved. Object changed. Reopen to compare.");return;
      }
      if(current())tell(heb?"לא נשמר. בדוק הרשאה או רענן את האובייקט.":"Not saved. Check edit permissions or refresh the object.");
    }).then(function(){editingLocks.delete(host);return verified;},function(){editingLocks.delete(host);return false;});
  }
  // Single-card nested aggregate parity: ask the engine once for the exact saved
  // expression in a fresh, dimensionless session cube if the saved page is zero.
  // Never alter selections or stored measures, and never apply this to grouped or
  // multi-measure layouts. The entire returned cell, including attributes, is kept.
  function checkSingle335(self,layout,props,data,current){
    var hc=layout.qHyperCube,cube=props&&props.qHyperCubeDef;
    var row=data.rows[0],original=row&&row[0]||hc.qGrandTotalRow&&hc.qGrandTotalRow[0],m=cube&&cube.qMeasures&&cube.qMeasures[0];
    function condition335(v){return typeof v==="string"?!!v.trim():v&&typeof v==="object"&&typeof v.qv==="string"?!!v.qv.trim():!!v;}
    if(!cube||!m||m.qLibraryId||!compatibleLayout(layout,props)||
       cube.qDimensions.length||cube.qMeasures.length!==1||hc.qDimensionInfo.length||
       !original||cellNumber(original)!==0||cube.qSuppressZero===true||
       hc.qError&&hc.qError.qErrorCode||hc.qCalcCondMsg||
       hc.qMeasureInfo[0]&&hc.qMeasureInfo[0].qError&&hc.qMeasureInfo[0].qError.qErrorCode||
       condition335(cube.qCalcCond)||cube.qCalcCondition&&condition335(cube.qCalcCondition.qCond)||
       cube.qMode&&cube.qMode!=="S"||
       typeof (m.qDef&&m.qDef.qDef)!=="string"||!/\bAggr\s*\(/i.test(m.qDef.qDef))return Promise.resolve(data);
    var state=hc.qStateName||cube.qStateName||props.qStateName||layout.qStateName||"$";
    if(typeof state!=="string"||state==="<inherited>"||!state||!current())return Promise.resolve(data);
    var app;try{app=qlik.currApp(self);}catch(_){return Promise.resolve(data);}
    if(!app||typeof app.createGenericObject!=="function"||typeof app.destroySessionObject!=="function")return Promise.resolve(data);
    var def={qHyperCubeDef:Object.assign({},cube,{qDimensions:[],qMeasures:[JSON.parse(JSON.stringify(m))],
      qStateName:state,qInitialDataFetch:[{qTop:0,qLeft:0,qHeight:1,qWidth:1}]})};
    return quickRead(app,def,function(x){return !!x.qHyperCube;},3500).then(function(x){
      if(!current())return data;
      var h=x.qHyperCube,pg=h.qDataPages&&h.qDataPages[0],matrix=pg&&pg.qMatrix,
        candidate=matrix&&matrix[0]&&matrix[0][0],num=cellNumber(candidate),
        mi=h.qMeasureInfo&&h.qMeasureInfo[0];
      if(!mi||mi.qError&&mi.qError.qErrorCode||h.qError&&h.qError.qErrorCode||h.qCalcCondMsg||
         h.qStateName&&h.qStateName!==state||h.qDimensionInfo&&h.qDimensionInfo.length||
         !Number.isFinite(num))return data;
      // If no change, retain the original data page (zero can be legitimate).
      var record={original:original,checked:candidate,used:num!==0};
      if(num===0)return Object.assign({},data,{single335:record});
      return Object.assign({},data,{rows:[[candidate]],first:[candidate],last:[candidate],loaded:1,count:1,known:true,capped:false,failures:false,single335:record});
    }).catch(function(){return data;});
  }
  function safeNum(x, min, max, fallback) {
    return typeof x === "number" && isFinite(x) ? Math.min(max, Math.max(min, x)) : fallback;
  }
  function safeColor(x) {
    if (typeof x !== "string") return null;
    x = x.trim();
    return /^(?:#[\da-f]{3}|#[\da-f]{4}|#[\da-f]{6}|#[\da-f]{8}|[a-zA-Z]{1,24}|(?:rgba?|hsla?)\([0-9.,%+ /-]+\))$/i.test(x) &&
      !/^(?:nan|null|undefined|inherit|initial|unset|revert)$/i.test(x) ? x : null;
  }
  function readRows(api, hc, cap, needsLast, current) {
    var count = hc.qSize && hc.qSize.qcy;
    var known = Number.isInteger(count) && count >= 0;
    var width = Math.max(1, hc.qDimensionInfo.length + hc.qMeasureInfo.length);
    var found = Object.create(null), next = 0, failures = false;
    function insert(pages, start) {
      (Array.isArray(pages) ? pages : []).forEach(function (page) {
        if (!page || !Array.isArray(page.qMatrix)) return;
        var top = page.qArea && Number.isInteger(page.qArea.qTop) ? page.qArea.qTop : start;
        if (page.qArea && page.qArea.qLeft) return;
        page.qMatrix.forEach(function (r, i) { if (top+i >= 0 && (!known || top+i<count) && Array.isArray(r) && r.length>=width) found[top+i]=r; });
        start = top + page.qMatrix.length; next = Math.max(next,start);
      });
    }
    insert(hc.qDataPages, 0);
    if (!known) count = next;
    var stop = Math.min(count, cap), fetchSize = Math.min(500, Math.floor(10000/width));
    function request(start,len) {
      return Promise.resolve().then(function () {
        if (!current() || !api || typeof api.getData !== "function") return [];
        return api.getData([{qTop:start,qLeft:0,qWidth:width,qHeight:len}]);
      }).then(function (pages) { insert(pages,start); if (!found[start]) failures=true; },
              function () { failures=true; });
    }
    var chain=Promise.resolve();
    for (let i=0;i<stop;i+=fetchSize) chain=chain.then(function () {
      if (!current() || failures) return;
      for (var j=i;j<Math.min(i+fetchSize,stop);j++) {
        if (!found[j]) return request(j, Math.min(i+fetchSize,stop)-j);
      }
    });
    if (needsLast && known && count) chain=chain.then(function () {
      if (!found[count-1] && current()) return request(count-1,1);
    });
    return chain.then(function () {
      if(!hc.qDimensionInfo.length&&!found[0]&&(!known||count>0)&&Array.isArray(hc.qGrandTotalRow)&&hc.qGrandTotalRow.length===width){
        found[0]=hc.qGrandTotalRow;stop=1;count=1;failures=false;
      }
      var rows=[];
      for(var i=0;i<stop;i++) rows.push(found[i]||null);
      return {rows:rows, first:found[0],last:found[count-1],count:count, known:known,
        loaded:rows.filter(Boolean).length, capped:count>stop, failures:failures};
    });
  }
  // Each measure retains its Qlik value and identity, including after regrouping.
  function name31(value){return typeof value==="string"?value.trim().normalize("NFC"):"";}
  function distribute31(count,width,minimum,gap){
    var capacity=Math.max(1,Math.floor((width+gap)/(minimum+gap)));
    var lines=Math.ceil(count/capacity),sizes=[];
    for(var i=0;i<lines;i++)sizes.push(Math.floor(count/lines)+(i<count%lines?1:0));
    return sizes;
  }
  function fitGroups31(parent){
    if(typeof getComputedStyle!=="function")return;
    // Outer rows obey Preferred width. Balance inner rows after outer widths settle.
    function balance31(panels,outer){
      if(!panels.length)return;
      var layouts=panels.map(function(panel){
        var width=panel.clientWidth;
        if(!width||panel.hasAttribute("data-stack31"))return null;
        var cells=Array.from(panel.children),gap=parseFloat(getComputedStyle(panel).columnGap)||0;
        var minimum=outer?Number(panel.getAttribute("data-width31")):136;
        return {cells:cells,gap:gap,lines:distribute31(cells.length,width,minimum,gap)};
      });
      layouts.forEach(function(layout){
        if(!layout)return;
        var i=0;
        layout.lines.forEach(function(n){
          var basis="calc((100% - "+(layout.gap*(n-1)+0.5)+"px) / "+n+")";
          for(var j=0;j<n;j++)layout.cells[i++].style.flexBasis=basis;
        });
      });
    }
    balance31(Array.from(parent.querySelectorAll(".mg29[data-width31]")),true);
    var panels=Array.from(parent.querySelectorAll(".mg29-inner"));
    if(!panels.length)return;
    balance31(panels,false);
    var values=Array.from(parent.querySelectorAll(".mg29-number"));
    values.forEach(function(el){el.style.removeProperty("--mg-fit");});
    var writes=[];
    values.forEach(function(el){
      if(el.clientWidth&&el.scrollWidth>el.clientWidth)
        writes.push([el,Math.max(10,parseFloat(getComputedStyle(el).fontSize)*el.clientWidth/el.scrollWidth*.97)]);
    });
    writes.forEach(function(x){x[0].style.setProperty("--mg-fit",x[1]+"px");});
  }
  function useGroups29(d){
    return !!(d&&(d.props&&d.props.layoutMode==="grouped"||d.qHyperCubeDef&&d.qHyperCubeDef.qDimensions&&d.qHyperCubeDef.qDimensions.length===2));
  }
  function groupedMarkup29(c){
    var p=c.props,he=c.heb,html="",max=0,per=new Map(),cards=[];
    var type=["common","series","goal","off"].includes(p.mkpScale29)?p.mkpScale29:"common";
    var colors=["#3289ce","#16946e","#8759b9","#d27a23"].map(function(v,i){return colorOf(p["mkpInk29"+i],v);});
    var partial=c.partial&&(type==="common"||type==="series");
    var heading=typeof p.mkpHeading29==="string"?p.mkpHeading29.trim().slice(0,180):"";
    var vertical=p.mkpStack29===true;
    c.groups.forEach(function(g){
      var buckets=new Map();
      g.tiles.forEach(function(t){
        var name=c.dims===2?"":name31(t.group31);
        if(!buckets.has(name))buckets.set(name,[]);
        buckets.get(name).push(t);
      });
      buckets.forEach(function(members,name){
        var title=name?(g.title?g.title+" · ":"")+name:g.title||(!c.dims?heading:"");
        if(!title&&buckets.size>1)title=he?"כללי":"General";
        cards.push({title:title,tiles:members});
      });
      g.tiles.forEach(function(t){
        if(Number.isFinite(t.amount)&&t.amount>=0){
          max=Math.max(max,t.amount);
          per.set(t.measure,Math.max(per.get(t.measure)||0,t.amount));
        }
      });
    });
    if(c.scaleSource&&type!=="goal"){
      c.scaleSource.forEach(function(t){
        if(!t.meta.hide&&Number.isFinite(t.amount)&&t.amount>=0){
          max=Math.max(max,t.amount);
          per.set(t.measure,Math.max(per.get(t.measure)||0,t.amount));
        }
      });
    }
    if(!cards.length)return "";
    var min=Math.round(safeNum(p.mkpWidth29,160,800,258));
    html='<div class="mkb-group mg29" data-width31="'+min+'" style="gap:'+c.gap+'px;--mg-min:'+min+'px">';
    if(c.plan){c.plan.shell+=html;html="";}
    cards.forEach(function(card){
      var bars30=c.plan&&(type==="series"||type==="common")?[]:null;
      var first=card.tiles[0],marked=/^(S|L|XS|XL)$/.test(first.state||"");
      var title=card.title,cardName=title,sel=c.analysis&&c.valid(first);
      var cardStyle="background:"+c.bg+";border-radius:"+safeNum(p.mkpRadius29,0,40,12)+"px;"+(c.border?"border:1px solid "+c.bc+";":"");
      html+='<div class="mg29-card'+(marked?' mg29-selected':'')+'" role="group" aria-label="'+esc(cardName||"KPI")+'" style="'+esc(cardStyle)+'">';
      if(cardName){
        var open=sel?'<button type="button" class="mg29-head mkb-click mkb-tile" data-idx="'+c.all.length+'" aria-pressed="'+marked+'" data-focus-key="'+esc(JSON.stringify(["head",first.elem,first.measure,cardName]))+'"':'<div class="mg29-head"';
        html+=open+' style="color:'+c.vc+';font-size:'+(first.dim33||safeNum(p.mkpTitleSize29,10,48,16))+'px"><bdi>'+esc(title)+'</bdi>'+(marked?' ✓':'')+(sel?'</button>':'</div>');
      }
      html+='<div class="mg29-inner"'+(vertical?' data-stack31="1"':'')+'>';
      card.tiles.forEach(function(t){
        var i=c.all.length,enabled=c.analysis&&c.valid(t),tag=enabled?"button":"div";
        c.all.push(t);
        var a=t.amount,z=t.visual||{},v=z.value||{},l=z.title||{},goal=t.goal;
        var denom=type==="goal"?t.target29:type==="series"?per.get(t.measure):max;
        var barColor=safeColor(t.bar29)||colors[t.slot29%4],ratio=a/denom;
        var drawable=type!=="off"&&!partial&&Number.isFinite(a)&&a>=0&&Number.isFinite(denom)&&denom>0;
        var pct=drawable?Math.min(100,100*ratio):0;
        var scale=type==="goal"?(he?"יעד":"Target"):type==="series"?(he?"מקסימום למדד":"Measure max"):(he?"מקסימום משותף":"Shared max");
        var barText=drawable?scale+" "+(type==="goal"&&goal.target?goal.target:goalFormat(denom,he,"plain",false)):"";
        if(type==="goal"&&drawable&&Number.isFinite(ratio))barText+=" · "+goalFormat(ratio,he,"percent",false);
        var desc=t.detailName+" · "+t.value;
        var hint=[desc,barText,t.band&&t.band.text,goal.badge,goal.target?goal.targetLabel+" "+goal.target:"",goal.ref?goal.refLabel+" "+goal.ref:"",goal.refDelta,t.tooltip,t.meta.note].filter(Boolean).join(" · ");
        if(bars30)bars30.push({hint:hint,width:pct.toFixed(3)+"%",text:barText||"—"});
        var cs=c.css+t.css+(t.bg?"background:"+t.bg+";":"")+surface28(t.visual);
        var pad31=Array.from(cs.matchAll(/(?:^|;)\s*padding:\s*(\d+)(?:px)?(?=;|$)/g));
        if(pad31.length)cs+="padding:"+Math.min(5,Number(pad31[pad31.length-1][1]))+"px;";
        var val=ink28(v,a,t.base,t.valueColor||"var(--mkp-value-color,"+c.vc+")");
        var lbl=ink28(l,a,t.base,"var(--mkp-title,"+c.lc+")");
        var valueSize=v.size?v.size+"px":"var(--mkp-value-size,"+c.size+"px)";
        var key=JSON.stringify(["col",t.elem,t.measure,t.category29,t.label]);
        html+='<div class="mg29-unit"><'+tag+' class="mkb-tile mg29-tile'+(enabled?' mkb-click':'')+'" data-idx="'+i+'"'+
          (Number.isInteger(t.row30)?' data-row30="'+t.row30+'"':'')+
          (enabled?' data-focus-key="'+esc(key)+'" aria-pressed="'+marked+'" type="button"':'')+
          ' aria-label="'+esc(hint)+'"'+(p.mkpTooltipMode==="off"?'':' title="'+esc(hint)+'"')+' style="'+esc(cs)+'">'+
          '<span class="mg29-label" style="color:'+lbl+';font-size:'+((c.dims===2?t.dim33:t.name33)||l.size||c.label)+'px;font-weight:'+(l.weight||400)+'"><bdi>'+esc(t.label)+'</bdi></span>'+
          besideValue('<span class="mg29-number" style="color:'+val+';--mg-size:'+valueSize+';font-weight:'+(v.weight||"var(--mkp-value-weight,600)")+'"><bdi>'+esc(t.value)+'</bdi></span>',goal);
        if(type!=="off"){
          html+='<span class="mg29-track" aria-hidden="true"'+(drawable?'':' style="visibility:hidden"')+'><span style="background:'+barColor+';width:'+pct.toFixed(3)+'%"></span></span>';
          if(type==="goal"||p.mkpShowScale29===true){
            html+='<small class="mg29-scale" style="color:'+c.lc+'">'+esc(barText||(type==="goal"?(he?"נדרש יעד חיובי וערך לא שלילי":"Requires a positive target and non-negative value"):"—"))+'</small>';
          }
        }

        if(t.meta.hide)html+='<small>'+(he?"מוסתר":"Hidden")+'</small>';
        var sameScale333=type==="goal"&&drawable;
        var showGoal333=goal.mode==="bullet"||goal.mode==="full";
        var groupedGoal333=Object.assign({},goal,{bar:showGoal333&&!sameScale333?goal.bar:null,ring:null,
          progress:showGoal333&&!sameScale333?goal.progress:"",target:sameScale333?"":goal.target});
        html+=bandHtml(t.band)+goalHtml(groupedGoal333)+'</'+tag+'>';
        if(c.advanced||c.navigate&&t.sheet){
          html+='<span class="mg29-tools">';
          if(c.advanced)html+='<button type="button" class="mkb-info-button" data-idx="'+i+'" aria-controls="'+c.info+'" aria-expanded="false" aria-haspopup="dialog" aria-label="'+esc((he?"מידע על ":"Details for ")+desc)+'">i</button>';
          if(c.navigate&&t.sheet)html+='<button type="button" class="mkb-sheet-button" data-idx="'+i+'" aria-label="'+esc((he?"גיליון ":"Sheet for ")+desc)+'">↗</button>';
          html+='</span>';
        }
        html+='</div>';
      });
      html+='</div></div>';
      if(c.plan){c.plan.items.push(html);c.plan.bars.push(bars30);html="";}
    });
    return html+'</div>';
  }
  var CSS = [
    ".mkb-root .mg29,.mg29[data-width31]{display:flex;flex-flow:row wrap;flex:none;min-width:0;min-height:auto;align-items:stretch}\n.mg29 .mg29-card{flex:1 1 var(--mg-min,258px);box-sizing:border-box;min-width:0;padding:8px 10px;display:flex;flex-direction:column;box-shadow:0 2px 5px rgba(21,44,64,.035)}\n.mg29 .mg29-card.mg29-selected{box-shadow:inset 0 0 0 2px #15815d;background-image:linear-gradient(#29ad8114,#29ad8114)!important}\n.mkb-root .mg29 .mg29-head,.mkb-root .mg29 .mg29-tile{align-items:stretch;justify-content:flex-start;container-type:normal;min-width:0;min-height:0;box-sizing:border-box;padding:0;text-align:start;overflow:visible;background:transparent;border:0;border-radius:4px;width:100%;font-family:inherit;white-space:normal;overflow-wrap:anywhere;line-height:1.25}\n.mkb-root .mg29 .mg29-head{display:block;font-weight:650;margin:0 0 11px}\n.mg29 .mg29-inner{display:flex;flex-wrap:wrap;gap:8px;align-items:stretch;min-width:0}.mg29 .mg29-inner>.mg29-unit{flex:1 1 136px}.mg29 .mg29-inner[data-stack31]>.mg29-unit{flex-basis:100%}.mkb-root .mg29 .mg29-head{margin-bottom:5px}.mkb-root .mg29 .mg29-unit>.mg29-tile{padding:4px 5px;align-items:stretch;justify-content:flex-start;min-height:0;overflow:visible}.mg29 .mg29-label{line-height:1.15}.mg29 .mg29-number{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;overflow-wrap:normal;font-size:var(--mg-fit,var(--mg-size));flex:none;min-width:0}.mg29 .mg29-number bdi{white-space:nowrap}.mg29 .mg29-unit .mg29-number{line-height:1.12}.mg29 .mg29-unit .mkb-goal{gap:2px 5px;margin-top:3px}\n.mg29 .mg29-unit{display:flex;flex-direction:column;min-width:0;gap:5px}\n.mg29 .mg29-number{display:block;letter-spacing:-.025em;margin-top:2px;line-height:1.22;font-variant-numeric:tabular-nums}\n.mg29 .mg29-track{display:block;border-radius:8px;margin-top:5px;background:rgba(134,147,161,.15);height:6px;width:100%;overflow:hidden}\n.mg29 .mg29-track>span{display:block;height:100%;border-radius:8px}\n.mg29 .mg29-tile small{font-size:12px;line-height:1.35;margin-top:6px}\n.mg29 .mg29-tools{display:flex;gap:5px;margin-top:auto}\n.mkb-root .mg29 .mg29-tools button{width:26px;height:26px;position:static;cursor:pointer}\n.mkb-root .mg29 .mkb-click:hover{background-color:rgba(123,172,196,.12)}\n.mkb-root .mg29 button:focus-visible{outline:2px solid #258cac;outline-offset:2px}\n",
    ".mkb-modal [data-f-batch][hidden]{display:none!important}.mkb-modal [data-f-batch]{margin-block:8px}",
    ".mkb-modal .mkb-home[hidden],.mkb-work[hidden],.mkb-modal [data-find-charts][hidden],.mkb-modal [data-import-jump][hidden],.mkb-work [hidden],.mkb-finder[hidden]{display:none!important}",
    ".mkb-modal .mkb-enter{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;background:#edf6f4;color:#205852;border:1px solid #c3e1dd;border-radius:10px;margin:10px 0;font-size:12px;flex-wrap:wrap}",
    ".mkb-modal .mkb-enter button,.mkb-work-bar .mkb-edit.mkb-primary{background:#00665f;border-color:#00665f;color:white}",
    ".mkb-work{font-size:13px}.mkb-root .mkb-work .mkx-sample [data-w-card] .mg29 .mkb-tile{box-shadow:none;height:auto}",
    ".mv28[data-fit='1'] .mv28-line>[data-mv-part='title']{flex:0 1 auto;max-width:100%;min-width:0;overflow:hidden;text-overflow:ellipsis;font-size:max(11px,calc(var(--mv-base) * var(--mv-factor,1)))}",
    ".mv28{flex:none;display:flex;flex-direction:column;align-self:stretch;width:100%;min-width:0;box-sizing:border-box}\n.mv28 .mv28-line{display:flex;flex:none;align-items:center;min-width:0}\n.mv28 .mv28-line+.mv28-line{margin-top:calc(var(--mv-gap) * var(--mv-factor,1))}\n.mv28 .mv28-line>[data-mv-part]{font-size:max(8px,calc(var(--mv-base) * var(--mv-factor,1)));white-space:nowrap;line-height:1.12;flex:none;display:block;max-width:none}\n.mv28 .mv28-line>[data-mv-part]+[data-mv-part]{margin-left:calc(var(--mv-gap) * var(--mv-factor,1))}\n.mv28 .mv28-line small{display:block;font-weight:500;font-size:max(9px,.67em);line-height:1.15;text-align:center}\n.mkb-tile .mv28 .mv28-line .mkb-icon{width:1em;height:1em;max-width:none;margin:0}\n.mkb-work .v28{color:#173753;font:14px/1.4 Arial,sans-serif;min-width:0;max-width:100%}\n.v28 h3{font:700 15px/1.4 Arial,sans-serif;margin:0 0 5px}\n.v28 .v28-top,.v28 .v28-tabs{display:flex;align-items:center;flex-wrap:wrap;justify-content:space-between}\n.v28 .v28-tabs{justify-content:flex-start;margin:6px -2px}\n.v28 p{font-size:13px;margin:6px 0 10px;color:#466079}\n.v28 .v28-tabs button,.v28-zones button{color:#264765;font:600 13px/1.35 Arial,sans-serif;padding:6px 9px;border-radius:8px;border:1px solid #cad8e6;background:white;cursor:pointer;min-width:0}\n.v28-tabs button{margin:2px;flex:1 1 auto}\n.v28 .v28-tabs button[aria-pressed=true]{background:#e1efff;border-color:#4272a8;color:#16467e}\n.v28 .v28-parts button[aria-pressed=true]{background:#00695f;color:white;border-color:#00695f}\n.v28 .v28-zones{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;background:#eef4fa;border:1px solid #c7daea;padding:10px;border-radius:12px}\n.v28-zones button{min-height:41px;overflow-wrap:anywhere}\n.v28-zones button[data-occupied=false]{font-size:17px;color:#68839b;background:transparent;border-style:dashed}\n.v28-zones button[draggable=true]{cursor:grab}\n.v28-zones button[aria-pressed=true]{background:#dcf5ee;color:#075b51;border:2px solid #008371}\n.v28-zones button[data-hot],.v28-zones button:hover,.v28 button:focus-visible,.v28 input:focus-visible,.v28 select:focus-visible{outline:2px solid #008371;outline-offset:1px}\n.v28-box{margin-top:10px;border:1px solid #d6e0eb;border-radius:11px;padding:12px;background:#fff}\n.v28-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(125px,100%),1fr));gap:8px;align-items:center}\n.v28 label{display:block;min-width:0;font-weight:600;color:#274867;font-size:13px}\n.v28 .v28-choice,.v28 .v28-slider{margin:7px 0}\n.v28 select,.v28 input[type=text]{width:100%;min-width:0;margin-top:4px;background:#fff;padding:7px;border:1px solid #b9ccdc;border-radius:7px;color:#193858;box-sizing:border-box;font:14px Arial}\n.v28 input[type=range]{width:100%;display:block;margin:6px 0 0;accent-color:#00776b}\n.v28 input[type=color]{width:34px;height:30px;vertical-align:middle;background:white;border:1px solid #b7cbdd;border-radius:7px;padding:2px;margin-inline-end:5px;cursor:pointer}\n.v28 output{color:#006f63;font-weight:700;margin-inline-start:6px}\n.v28 input[aria-invalid=true]{border-color:#b32e45}\n@media(max-width:510px){.v28 .v28-zones{padding:5px;gap:4px}.v28-zones button{font-size:12px;padding:3px}.v28 .v28-box{padding:8px}}\n.v28-screen{min-width:0;padding:8px;background:#f3f7fb;margin-top:8px;border-radius:8px;font-size:13px}\n.v28-scroll{overflow:auto;padding:6px 0;max-width:100%}\n.v28-scroll>div{margin:auto}\n.v28-scroll .mkb-tile{width:100%;height:100%;min-height:0;min-width:0;box-sizing:border-box}\n.v28 .v28-slider output{display:inline-block;margin-inline:5px}\n",
    ".mkb-work[data-quick]>.mkx-layout,.mkb-work[data-quick]>.mkx-top,.mkb-work[data-quick]>.mkb-nav,.mkb-work[data-quick]>.mkb-work-foot,.mkb-work .qw-panel [hidden],.mkb-work .qw-panel[hidden]{display:none!important}\n.mkb-work .qw-panel{display:flex;flex:1;flex-direction:column;min-height:0;color:#173451;background:#f5f8fc;text-align:start;font:14px/1.45 Arial,sans-serif}\n.qw-head,.qw-hit{display:flex;justify-content:space-between;align-items:center;background:white;border-bottom:1px solid #dae5f0;padding:10px 18px}\n.qw-head strong{font-size:17px;color:#006b61}\n.qw-scroll{padding:18px;overflow:auto;flex:1;min-height:0}\n.qw-scroll h2{font-size:21px;font-weight:700;margin:8px 0}\n.qw-scroll h3{font-size:15px;font-weight:700;margin:14px 0 5px}\n.qw-scroll p{margin:6px 0 14px}\n.qw-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(178px,100%),1fr));gap:10px;margin:15px 0}\n.qw-grid button,.qw-hit button:first-child,.qw-results button{cursor:pointer;min-width:0;background:white;border:1px solid transparent;font:inherit;color:inherit;text-align:start;padding:10px 12px}\n.qw-grid button{display:flex;flex-direction:column;justify-content:space-between;min-height:132px;border-radius:12px;border-color:#cfdfed;box-shadow:0 2px 5px #172e5008}\n.qw-grid button:hover,.qw-grid button:focus,.qw-hit button:first-child:hover,.qw-results button:hover{background:#eefaf7;border-color:#008474}\n.qw-grid b{font-size:15px;font-weight:700}\n.qw-grid span{align-self:stretch;display:flex;align-items:center;justify-content:center;gap:8px;font-size:22px;font-weight:bold;color:#144486;padding:10px 0}\n.qw-grid em{color:#00766a;background:#e4f6f1;padding:3px 6px;font-size:13px;border-radius:6px;font-style:normal}\n.qw-meter{width:68px;height:7px;border-radius:4px;background:linear-gradient(to right,#008678 75%,#d4e4ee 75%)}\n.qw-scroll small{display:block;font-size:12px;color:#48647d;overflow-wrap:anywhere}\n.qw-columns{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:16px;align-items:start}\n.qw-inputs,.qw-live,.qw-hit{padding:15px;border:1px solid #dce6f0;border-radius:11px;background:#fff;min-width:0}\n.qw-live{background:#e9f1fc}\n.qw-live pre{white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.5 monospace;text-align:left;margin-top:14px}\n.qw-card{background:white;text-align:center;border:1px solid #cbdcea;border-radius:9px;padding:14px 5px;margin:10px 0;overflow-wrap:anywhere}\n.qw-card strong{display:block;font:bold 26px/1.4 Arial;color:#164884}\n.qw-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:9px}\n.qw-scroll label{display:block;font-weight:bold;margin:6px 0}\n.qw-scroll input:not([type=checkbox]),.qw-scroll select{display:block;box-sizing:border-box;width:100%;color:#193b58;background:white;border:1px solid #b6c9d9;border-radius:7px;font:14px Arial;padding:8px;margin:5px 0;min-width:0}\n.qw-scroll :focus-visible{outline:2px solid #008678;outline-offset:1px}\n.qw-field{min-width:0}\n.qw-results{max-height:142px;overflow:auto;border:1px solid #c9dceb;border-radius:8px}\n.qw-results button{display:block;width:100%;padding:5px 8px;overflow-wrap:anywhere}\n.qw-scroll .qw-warn{color:#954800;margin-top:14px}\n.qw-hit{padding:6px;margin-top:6px}\n.qw-hit button:first-child{flex:1}\n.qw-hit strong{font-weight:bold;color:#006b61}\n.mkb-work .mkb-nav [data-w-newkpi]{background:#006b61;color:white;border-color:#006b61}\n@media(max-width:680px){.qw-columns,.qw-row{display:block}.qw-live{margin-top:10px}.qw-scroll{padding:10px}.mkb-work .mkb-nav [data-w-count]{display:none}.mkb-work .mkb-nav{flex-wrap:wrap}}\n.qw-grid em,.qw-grid i,.qw-grid svg{margin-inline-start:5px}\n@media(max-width:680px){.mkb-work .mkb-nav [data-w-settings27] span{display:none}}\n.qw-cta{background:#f5f8fc;display:flex;align-items:center;justify-content:space-between;padding:12px 2px}\n.qw-cta button{flex:none}.qw-cta .qw-warn{margin:0 6px}\n@media(min-width:710px){.qw-cta{position:sticky;bottom:-18px;border-top:1px solid #d5e0ec}}\n@media(max-width:530px){.qw-cta{display:block}.qw-cta button{width:100%;margin-top:7px}}\n",
    ".mkb-work-bar,.mkb-work-top,.mkb-ask{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-block:8px}",
    ".mkb-work-top{margin:0;flex-wrap:nowrap}",
    ".mkb-work-top label{overflow-wrap:anywhere;flex:1;min-width:0;font-weight:600}",
    ".mkb-work-bar strong,.mkb-work-bar [data-w-count]{flex:auto}",
    ".mkb-work .mkb-edit,.mkb-modal .mkb-enter button,.mkb-source{font:600 12px/1.35 system-ui;padding:7px 10px}",
    ".mkb-work-row{border:1px solid #d6e2eb;background:#fff;padding:8px 10px;border-radius:10px;min-width:0;margin-block:6px}",
    ".mkb-work-row:focus-within{border-color:#167e79}",
    ".mkb-work-row small,.mkb-linked{display:inline-block;font-size:11px;background:#dcf5ed;color:#176656;border-radius:5px;padding:3px 6px;overflow-wrap:anywhere;max-width:100%;box-sizing:border-box}",
    ".mkb-linked{margin-top:5px;background:#e9f1fa;color:#295886}",
    ".mkb-work textarea,.mkb-work-bar input:not([type=checkbox]),.mkb-finder select{box-sizing:border-box;min-width:0;max-width:100%;flex:1 1 140px;padding:7px;border:1px solid #b9ccd9;border-radius:6px;background:#f7fafd;font:inherit;color:#173353}",
    ".mkb-work textarea{width:100%;resize:vertical;margin-top:6px;font:13px/1.4 monospace;display:block;text-align:left}",
    ".mkb-grip{display:inline-block;cursor:grab;user-select:none;letter-spacing:1px;color:#476988;padding-inline:3px;font-size:18px}",
    ".mkb-modal [data-over]{outline:2px solid #098b80;background:#e8f7f4}",
    ".mkb-work [data-w-message],.mkb-finder [data-f-status]{color:#395975;font-size:12px;min-height:20px;margin-block:6px}",
    ".mkb-work [data-w-diff]{border:1px solid #b3d7d0;background:#f4fbf9;border-radius:9px;padding:10px;overflow-wrap:anywhere}",
    ".mkb-work [data-w-diff] div{border-top:1px solid #cde8df;margin-top:6px;padding-top:5px}",
    ".mkb-work del,.mkb-work code{display:block;white-space:pre-wrap;font:12px/1.6 monospace;color:#08633e;text-align:left}",
    ".mkb-work del{color:#8b333b}",
    ".mkb-work-foot{position:sticky;bottom:-1px;justify-content:flex-end;background:white;border-top:1px solid #d1e2ef;padding-block:9px;margin:0}",
    ".mkb-ask{position:sticky;top:0;background:#fff5da;padding:10px;border-radius:8px;z-index:2}",
    ".mkb-finder [data-f-results]{max-height:185px;overflow:auto}",
    ".mkb-source{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;width:100%;text-align:start;cursor:pointer;background:white;border:0;border-bottom:1px solid #d5e3ef;overflow-wrap:anywhere;color:#15395a}",
    ".mkb-source:hover,.mkb-source:focus{background:#e5f3f1}",
    ".mkb-source small{font-weight:400;color:#506380}",
    ".mkb-modal .mkb-edit:focus-visible,.mkb-work textarea:focus-visible,.mkb-work input:focus-visible{outline:2px solid #167c77;outline-offset:2px}",
    ".mkb-work-top .mkb-rename{min-width:0;flex:1 1 12em;padding:5px 7px;color:#173457;border:1px solid #c6d6e3;border-radius:5px;font:600 13px system-ui;background:white}",
    ".mkb-work-top label{flex:0 1 auto}",
    ".mkb-work-top label input{margin:0}",
    ".mkb-work-top .mkb-edit{padding:4px 7px}",
    ".mkb-work-top small{flex:none}",
    ".mkb-work-bar .mkb-edit{max-width:100%;white-space:normal}",
    "@media(max-width:390px){.mkb-work-top{gap:4px}.mkb-work-top .mkb-rename{padding:4px}.mkb-work-top .mkb-grip{padding:0}.mkb-work-row{padding-inline:5px}}",
    ".mkb-modal[data-editing] {font-family:Arial,\"Segoe UI\",sans-serif;color:#163151;background:#f5f8fc}",
    ".mkb-modal[data-editing] .mkb-modal-head{background:#fff;padding:17px 20px;align-items:center}",
    ".mkb-modal[data-editing] .mkb-modal-title{font:700 22px/1.2 Arial,sans-serif;letter-spacing:normal;color:#132f50}",
    ".mkb-modal[data-editing] .mkb-modal-hint{font:400 14px/1.4 Arial,sans-serif;letter-spacing:normal}",
    ".mkb-modal[data-editing] .mkb-modal-body{padding:0 18px 0;scroll-padding-block:45px 94px}",
    ".mkb-modal[data-editing] .mkb-modal-foot{display:none}",
    ".mkb-work{color:#18324f;font:14px/1.45 Arial,sans-serif}",
    ".mkb-work svg{flex:none;pointer-events:none}",
    ".mkb-work .mkb-edit,.mkb-work [data-expand],.mkb-work .mkb-grip,.mkb-kind,.mkb-tools label{display:inline-flex;align-items:center;justify-content:center;gap:6px}",
    ".mkb-work .mkb-edit{font:600 13px/1.35 Arial,sans-serif;border:1px solid #cfdaea;border-radius:8px;min-height:32px}",
    ".mkb-work .mkb-edit:not(:disabled):hover{background:#eff5ff;color:#154576;border-color:#93b0ce}",
    ".mkb-work .mkb-edit.mkb-primary:not(:disabled){background:#006b63;color:white;border-color:#006b63}",
    ".mkb-work .mkb-edit.mkb-primary:not(:disabled):hover{background:#00534c}",
    ".mkb-work .mkb-edit:disabled{opacity:.53}",
    ".mkb-work .mkb-nav{margin:10px 0;gap:7px}",
    ".mkb-work [data-w-back],.mkb-work [data-w-discard]{border:0;background:none;padding-inline:3px;color:#1b547b}",
    ".mkb-work [data-w-discard]{color:#963937}",
    ".mkb-work [data-w-count]{text-align:center;color:#496580;font-size:13px}",
    ".mkb-work [data-w-undo],.mkb-work [data-w-redo]{padding:6px}",
    ".mkb-modal[dir=rtl] .mkb-work :is([data-w-undo],[data-w-redo]) svg{transform:scaleX(-1)}",
    ".mkb-tools{background:#e8f0fa;padding:9px 12px;margin-bottom:10px;border-radius:10px}",
    ".mkb-tools .mkb-work-bar,.mkb-work-foot .mkb-work-bar{margin:0;gap:8px}",
    ".mkb-tools label{font-weight:700;gap:9px}",
    ".mkb-work input[type=checkbox]{margin:0;cursor:pointer;width:16px;height:16px;accent-color:#00766c;flex:none}",
    ".mkb-work [data-w-guide]{font-size:13px;color:#385775;padding-inline-start:11px;border-inline-start:1px solid #b4c9df}",
    ".mkb-work [data-w-note],.mkb-work [data-w-matches]{margin-top:6px;color:#305374;font-size:13px}",
    ".mkb-work [data-w-matches]{margin-bottom:6px}",
    ".mkb-work [data-w-tools][aria-expanded=true]{background:#d3eae8;color:#005d56;border-color:#80c6c0}",
    ".mkb-work-row{margin-block:8px;border:1px solid #d6e0ed;border-radius:12px;padding:9px 11px;box-shadow:0 2px 3px #1a426006}",
    ".mkb-work-row[data-shown=\"1\"]{border-color:#83bcb8;box-shadow:0 2px 6px #17496009}",
    ".mkb-work-row[data-selected=\"1\"]{background:#f2fdfa;border-color:#2c968a;box-shadow:inset 0 0 0 1px #2c968a}",
    ".mkb-work-top{gap:6px}",
    ".mkb-work-top .mkb-grip{padding:0;width:16px;color:#67819b}",
    ".mkb-work-top .mkb-edit{padding:4px;min-height:29px;color:#375573}",
    ".mkb-work-top .mkb-edit:disabled{opacity:.28}",
    ".mkb-work [data-expand]{font:700 15px/1.35 Arial,sans-serif;color:#142f50;cursor:pointer;min-width:0;flex:1;gap:10px;padding:3px;background:transparent;border:0;text-align:start;min-height:34px}",
    ".mkb-work [data-expand] [data-name]{flex:1;overflow-wrap:anywhere;min-width:0;unicode-bidi:isolate}",
    ".mkb-work [data-expand]:hover [data-name]{color:#007067;text-decoration:underline}",
    ".mkb-work [data-expand]>svg{color:#58738f}",
    ".mkb-work [data-expand][aria-expanded=true]>svg{transform:rotate(180deg)}",
    ".mkb-work .mkb-index{font-size:12px;color:#45617e;background:#eef3f9;min-width:22px;text-align:center;line-height:22px;border-radius:7px}",
    ".mkb-kind{font:600 12px/1.2 Arial,sans-serif;gap:5px;border-radius:20px;padding:5px 9px;flex:none}",
    ".mkb-kind svg{width:14px;height:14px}",
    ".mkb-local{color:#00695e;background:#dbf5ee}",
    ".mkb-master{color:#2c5296;background:#eaf1ff}",
    ".mkb-work-top [data-mark]{background:#fff2d5;color:#835015}",
    ".mkb-work [data-panel]{border-top:1px solid #e0e8f2;padding:10px 5px 4px;margin-top:7px;display:grid;gap:10px}",
    ".mkb-work [data-panel] label{font-size:14px;font-weight:700;min-width:0}",
    ".mkb-work [data-panel] label span{font-weight:400;font-size:12px;color:#536e89;margin-inline-start:5px}",
    ".mkb-work [data-panel] input,.mkb-work [data-panel] textarea{display:block;width:100%;box-sizing:border-box;margin-top:4px;background:#fff;color:#152f51;padding:8px 10px;border:1px solid #c3d2e1;border-radius:7px;font:14px/1.35 Arial,sans-serif}",
    ".mkb-work [data-panel] textarea{font:14px/1.4 Consolas,monospace;background:#f6f9fd;text-align:left;unicode-bidi:plaintext}",
    ".mkb-work .mkb-explain{color:#264f75;font-size:14px}",
    ".mkb-work .mkb-id{color:#48617c;font-size:12px;overflow-wrap:anywhere;user-select:text}",
    ".mkb-work-foot{border-top:1px solid #d6e1eb;margin:12px -18px 0;padding:12px 18px;bottom:0;z-index:1}",
    ".mkb-work-foot [data-w-message]:empty{display:none}",
    ".mkb-work-foot [data-w-message]{margin:0 0 5px;color:#183f68;font-size:13px}",
    ".mkb-work [data-w-state]{flex:auto;color:#4e6781;font-size:13px}",
    ".mkb-work [data-w-state][data-dirty=\"1\"]{color:#865014}",
    ".mkb-work [data-w-state]:before{content:\"\";display:inline-block;margin-inline-end:6px;width:7px;height:7px;border-radius:50%;background:currentColor}",
    ".mkb-work [data-w-diff]{margin-top:10px;scroll-margin-block-end:12px}",
    "@media(max-width:560px){.mkb-modal[data-editing] .mkb-modal-body{padding-inline:8px}.mkb-modal[data-editing] .mkb-modal-head{padding:12px}.mkb-work-foot{margin-inline:-8px;padding:9px}.mkb-work [data-expand]{gap:5px;flex-wrap:wrap;justify-content:start;font-size:14px}.mkb-work [data-expand] [data-name]{flex:1 1 68%;min-width:45px}.mkb-work .mkb-index{display:none}.mkb-work-row{padding:6px}.mkb-work-top{gap:4px}.mkb-work-top .mkb-edit{padding:3px}.mkb-tools{padding:7px}.mkb-work [data-w-guide]{border:0;padding:0}.mkb-work [data-w-count]{font-size:12px}.mkb-work .mkb-nav{gap:4px}.mkb-work .mkb-edit{font-size:12px}.mkb-work [data-w-state]{font-size:12px}.mkb-kind{padding:3px 6px}}",
    ".mkb-work-row{margin:8px 0}",
    ".mkb-work .mkb-work-bar,.mkb-work .mkb-work-top,.mkb-work [data-expand],.mkb-work .mkb-edit,.mkb-work .mkb-kind,.mkb-tools label{column-gap:0}",
    ".mkb-work .mkb-work-bar>*+*{margin-inline-start:7px}",
    ".mkb-work .mkb-work-top>*+*{margin-inline-start:6px}",
    ".mkb-work .mkb-work-top input[type=checkbox]{margin-inline-start:6px}",
    ".mkb-work [data-expand]>*+*{margin-inline-start:9px}",
    ".mkb-work .mkb-kind svg,.mkb-work .mkb-edit svg:not(:only-child),.mkb-tools label input[type=checkbox]{margin-inline-end:6px}",
    ".mkb-work .mkb-tools [data-w-guide]{margin-inline-start:12px}",
    ".mkb-work .mkb-work-foot{margin:12px -18px 0}",
    ".mkb-work [data-panel]{min-width:0;grid-template-columns:minmax(0,1fr)}",
    ".mkb-work [data-w-diff] bdi{overflow-wrap:anywhere}",
    ".mkb-work [data-w-message]{overflow-wrap:anywhere}",
    ".mkb-work-foot [data-w-message][data-error]{background:#fff1ee;color:#942a1e;border-inline-start:3px solid #bd3929;padding:6px 10px;font-weight:600}",
    ".mkb-modal[data-editing] .mkb-modal-foot:has(.mkb-edit-status:not(:empty)){display:block}",
    "@media(max-width:560px){.mkb-work .mkb-work-foot{margin:10px -8px 0}.mkb-work .mkb-work-top>*+*,.mkb-work .mkb-work-top input[type=checkbox],.mkb-work [data-expand]>*+*,.mkb-work .mkb-work-bar>*+*{margin-inline-start:4px}.mkb-work .mkb-tools [data-w-guide]{margin:0}.mkb-work [data-expand] [data-name]{flex-basis:100%}.mkb-work [data-expand] .mkb-kind{margin-inline-start:0}}",
    ".mkb-work [data-w-search] .mkb-work-bar{align-items:flex-end}",
    ".mkb-work [data-w-search] label{flex:1 1 140px;display:block;min-width:0;font-size:13px}",
    ".mkb-work [data-w-search] input:not([type=checkbox]){display:block;width:100%;margin:4px 0 0;font-weight:400;background:#fff}",
    ".mkb-work .mkb-edit svg:first-child:last-child{margin:0}",

    ".mkb-root{display:flex;flex-direction:column;width:100%;height:100%;box-sizing:border-box;padding:6px;overflow:auto;font-family:inherit}",
    ".mkb-group{display:flex;flex-direction:column;min-height:0}",
    ".mkb-group.mkb-fillh{flex:1 1 0}",
    // Empty live regions must not participate in the root flex gap. Preserve real messages.
    ".mkb-root>.mkb-action-status:empty{position:absolute;width:0;height:0;padding:0;margin:0;border:0}",
    ".mkb-root>.mkb-action-status:not(:empty),.mkb-root>.mkb-status,.mkb-root>.mkb-reader-tools{flex-shrink:0}",
    // Reclaim up to 6 px per side before scrolling. Let overflowing rows keep their actual heights.
    ".mkb-root.mkb-fit-row{padding-top:0;padding-bottom:0;row-gap:0!important}",
    ".mkb-root.mkb-fit-row>.mkb-group{flex:none}",
    ".mkb-root.mkb-fit-row::before,.mkb-root.mkb-fit-row::after{content:'';display:block;flex:0 1 6px;min-height:0}",
    ".mkb-root.mkb-fit-row>.mkb-group>.mkb-line{flex:0 0 auto}.mkb-root.mkb-fit-row>.mkb-action-status:not(:empty){margin-top:4px}",

    ".mkb-caption{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:clamp(9px,4cqi,12px);color:var(--mkp-title,#46627b);line-height:1.1}",
    ".mkb-number-pair{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 0;max-width:100%;flex:none;line-height:1.05}.mkb-secondary{display:grid;justify-items:center;margin-inline:6px;line-height:1.15;color:var(--mkp-title,#405c76);font-size:12px;font-weight:650;min-width:0;max-width:100%;overflow-wrap:anywhere}.mkb-secondary small{font-size:10px;font-weight:400}.mkb-goal-number+.mkb-goal-number{margin-inline-start:6px}",
    "@container mkp-card (max-width:155px){.mkb-number-pair .mkb-value{font-size:min(var(--mkp-value-size,22px),22px)!important}.mkb-secondary{font-size:10px}.mkb-secondary small{display:none}}",
    ".mkb-title{font-weight:600;margin:0 0 4px 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".mkb-line{display:flex;flex:1 1 auto;min-height:0}",
    ".mkb-line.mkb-nowrap{flex-wrap:nowrap;overflow-x:auto}",
    ".mkb-line.mkb-wrapon{flex-wrap:wrap;align-content:flex-start}",
    ".mkb-tile{display:flex;flex-direction:column;justify-content:center;align-items:center;",
    "box-sizing:border-box;padding:8px 10px;overflow:hidden;text-align:center;min-width:0}",
    "button.mkb-tile{font:inherit;appearance:none;width:auto;color:inherit}",
    ".mkb-tile.mkb-click{cursor:pointer}",
    ".mkb-card-wrap{position:relative;display:flex;min-width:0;box-sizing:border-box}",
    ".mkb-card-wrap>.mkb-tile{width:100%!important;height:100%;min-width:0!important;padding-inline:25px}",
    ".mkb-info-button{position:absolute;inset-block-start:4px;inset-inline-end:4px;border:1px solid #b9c9de;border-radius:50%;background:#f7fbff;color:#17355d;width:22px;height:22px;padding:0;font:700 13px/1 system-ui;cursor:pointer}",
    ".mkb-card-actions{position:absolute;inset-block-start:4px;inset-inline-end:4px;display:flex;gap:3px;align-items:center}",
    ".mkb-card-actions .mkb-info-button{position:static}",
    ".mkb-card-wrap.mkb-two-actions .mkb-info-button{position:absolute;inset-inline-end:auto;inset-inline-start:4px;inset-block-start:0;pointer-events:auto}",
    ".mkb-card-wrap.mkb-two-actions .mkb-card-actions{inset-inline:0;justify-content:flex-end;pointer-events:none;padding-inline:4px}",
    ".mkb-card-wrap.mkb-two-actions .mkb-sheet-button{pointer-events:auto}",
    ".mkb-sheet-button,.mkb-axis-select{font:600 12px/1.2 system-ui;color:#17355d;border:1px solid #b9c9de;background:#f7fbff;border-radius:6px;padding:4px 6px;cursor:pointer}",
    ".mkb-card-actions .mkb-sheet-button{width:22px;height:22px;padding:0;border-radius:50%;font-size:14px}",
    ".mkb-reader-tools{display:flex;align-items:center;gap:5px 8px;flex-wrap:wrap;font-size:12px;padding:0 2px}",
    ".mkb-axis-select{max-width:min(240px,100%)}.mkb-reader-tools label{display:flex;align-items:center;gap:5px;min-width:0}.mkb-reader-hint{color:#4a6384}",
    ".mkb-sheet-button:focus-visible,.mkb-axis-select:focus-visible,.mkb-info-button:focus-visible,.mkb-info-close:focus-visible{outline:2px solid #1766d1;outline-offset:2px}",
    ".mkb-info-panel{box-sizing:border-box;padding:0;width:min(350px,calc(100vw - 20px));max-height:calc(100vh - 20px);max-height:calc(100dvh - 20px);border:1px solid #c7d6ea;border-radius:12px;background:#fff;color:#172f54;box-shadow:0 12px 40px #142a5245;font:13px/1.4 system-ui;overflow:auto}",
    ".mkb-info-panel:popover-open{position:fixed;inset:auto;margin:0}",
    ".mkb-info-panel::backdrop{background:#10264455}",
    ".mkb-info-head{position:sticky;top:0;display:flex;justify-content:space-between;gap:10px;align-items:flex-start;padding:10px 12px;background:#eef4ff;border-bottom:1px solid #d3e0f3}",
    ".mkb-info-title{margin:0;font-size:15px;overflow-wrap:anywhere}",
    ".mkb-info-close{background:white;border:1px solid #c4d2e7;border-radius:6px;color:#17355d;width:25px;height:25px;padding:0;cursor:pointer;flex:none}",
    ".mkb-info-list{margin:0;display:grid;grid-template-columns:minmax(90px,1fr) minmax(75px,1fr);gap:6px 9px;padding:10px 12px}",
    ".mkb-info-list dt{color:#465e7b;overflow-wrap:anywhere}.mkb-info-list dd{margin:0;font-weight:700;overflow-wrap:anywhere}",
    ".mkb-info-note{white-space:pre-wrap;overflow-wrap:anywhere;margin:0;padding:0 12px 10px;color:#3b5474}",
    ".mkp-band{display:inline-flex;max-width:100%;align-self:center;align-items:center;gap:5px;border-radius:10px;font:600 11px/1.35 Arial,sans-serif;padding:2px 8px;margin-top:3px;overflow-wrap:anywhere;box-sizing:border-box;letter-spacing:normal}",
    ".mkp-band:before{content:\"\";display:inline-block;border-radius:50%;height:6px;width:6px;background:currentColor;flex-shrink:0}",
    ".mkp-band-0{background:#ffe6eb;color:#941e3e}.mkp-band-1{background:#fff1d5;color:#7c4804}.mkp-band-2{background:#d9f5ec;color:#095e4c}.mkp-band-3{background:#e7edf5;color:#45576e}",
    ".mkp-ring{display:inline-flex;align-items:center;gap:5px;font-size:13px;font-weight:700;max-width:100%;overflow-wrap:anywhere;color:var(--mkp-label-color,#304660)}",
    ".mkp-ring svg{width:35px;height:35px;flex-shrink:0;fill:none;stroke-width:5px}",
    ".mkb-smart.mkb-tiny>:where(.mkb-group) .mkp-ring svg{width:19px;height:19px}",
    ".mkp-trend{margin:5px 12px 12px;border:1px solid #d6e6ee;background:#f6fafc;border-radius:10px;padding:10px;font-size:12px;color:#284565}",
    ".mkp-trend-head{display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px}.mkp-range{margin-top:5px;color:#436280}",
    ".mkp-trend[hidden]{display:none!important}",
    ".mkb-work .mkp-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}",
    ".mkb-work .mkp-pair label{min-width:0}",
    ".mkb-work .mkp-steps{display:grid;gap:6px;padding:9px 0}",
    ".mkb-work .mkp-step{display:grid;grid-template-columns:minmax(80px,1fr) minmax(0,1.4fr);align-items:center;gap:10px;padding:6px 10px;border-radius:8px;background:#f4f8fb;border-inline-start:4px solid var(--strip)}",
    ".mkb-work .mkp-step input{width:100%;min-width:0;box-sizing:border-box;padding:7px;border-radius:6px;border:1px solid #c7d7e6;background:white;color:#143252;font:inherit}",
    ".mkb-work .mkp-step bdi{font-size:12px;font-weight:600;color:#274764;overflow-wrap:anywhere}",
    ".mkb-work .mkp-warn{display:block;color:#98233b;font-size:12px;margin:6px 0}",
    ".mkb-work .mkp-warn:empty{display:none}",
    ".mkb-work .mkp-fx{background:#edf6fb;border-radius:9px;padding:12px;line-height:1.5;color:#163959}",
    ".mkb-work .mkp-fx pre{display:block;white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.55 Consolas,monospace;color:#0b584f;background:white;padding:10px;border-radius:6px;user-select:text}",
    ".mkb-work .mkp-fx pre:empty{display:none}",
    ".mkb-work .mkp-fx summary{cursor:pointer;font-weight:700;color:#075f65}",
    "@media(max-width:490px){.mkb-work .mkp-pair,.mkb-work .mkp-step{grid-template-columns:minmax(0,1fr)}}",
    ".mkb-card-wrap.mkb-two-actions .mkb-card-actions{top:5px;left:5px;right:5px;display:flex;justify-content:space-between;padding:0}",
    ".mkb-card-wrap.mkb-two-actions .mkb-card-actions .mkb-info-button{position:static}",
    ".mkb-card-wrap:not(.mkb-two-actions) .mkb-card-actions{top:5px}",
    ".mkb-root[dir=rtl] .mkb-card-wrap:not(.mkb-two-actions) .mkb-card-actions{left:5px;right:auto}",
    ".mkb-root[dir=ltr] .mkb-card-wrap:not(.mkb-two-actions) .mkb-card-actions{right:5px;left:auto}",
    ".mkb-goal .mkp-ring{margin:2px 5px}.mkp-ring svg{margin-inline-end:3px}",
    ".mkb-work .mkh-hint,.mkb-work .mkh-note{display:block;margin:4px 0 7px;color:#49627b;font-size:12.5px;font-weight:400;line-height:1.45;overflow-wrap:anywhere}",
    ".mkb-work .mkh-type{display:inline-block;background:#eff4fa;color:#385877;border-radius:5px;font:600 11px/1.6 Arial,sans-serif;padding:1px 7px;margin-inline-start:7px}",
    ".mkb-work .mkh-req{background:#fff3de;color:#804804}",
    ".mkb-work .mkh-example,.mkb-work .mkh-actions{display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin:5px 0}",
    ".mkb-work .mkh-example{background:#eef5f9;border-radius:7px;padding:6px 8px;margin-top:-3px;justify-content:space-between}",
    ".mkb-work .mkh-example code,.mkb-work .mkh-manual code{direction:ltr;font:12px/1.45 Consolas,monospace;color:#24506d;overflow-wrap:anywhere;white-space:pre-wrap;min-width:0;user-select:text}",
    ".mkb-work .mkh-example button{font-size:12px;min-height:26px;padding:3px 8px}",
    ".mkb-work .mkh-example button:disabled{display:none}",
    ".mkb-work .mkh-dest{border-top:1px solid #dbe5ee;padding-top:13px;margin-top:18px}",
    ".mkb-work .mkh-dest summary{color:#175687;font-weight:600;font-size:12px;cursor:pointer}",
    ".mkb-work .mkh-manual b{background:#cff3e9;color:#04544f;padding:2px 3px}",
    ".mkb-work [data-w-sheetrows]{max-height:156px;overflow:auto;display:grid;gap:4px}",
    ".mkb-work [data-w-sheetrows] button{display:flex;align-items:center;justify-content:space-between;gap:8px;border:1px solid #d7e1ed;background:white;color:#153655;border-radius:7px;font:600 13px/1.4 Arial,sans-serif;padding:8px;cursor:pointer;min-width:0;overflow-wrap:anywhere;text-align:start}",
    ".mkb-work [data-w-sheetrows] button small{color:#43617d;max-width:43%;overflow-wrap:anywhere}",
    ".mkb-work [data-w-sheetrows] button:hover,.mkb-work [data-w-sheetrows] button:focus{background:#ebf9f6;border-color:#168777}",
    ".mkb-work .mkh-start{padding:10px 12px;margin:0 0 10px;background:#e8f4f6;border-radius:9px;font-size:13px;color:#144c56;line-height:1.45}",
    ".mkb-work .mkh-start strong{display:block;margin-bottom:2px}",
    ".mkb-work .mkx-group label.mkx-field{margin-bottom:6px}",
    ".mkb-work .mkh-area{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;margin:10px 0 7px;background:#e6edf5;border-radius:8px}",
    ".mkb-work .mkh-area button{border:1px solid transparent;background:transparent;font:600 13px/1.35 Arial,sans-serif;color:#364f6c;cursor:pointer;padding:7px;border-radius:6px}",
    ".mkb-work .mkh-area button[aria-pressed=true]{border-color:#7cbfb4;background:white;color:#006358}",
    ".mkp-goal-percent{padding:2px 5px;margin:1px 3px;background:#edf4fa;color:#113b60;font-weight:750;border-radius:6px;font-size:12px}.mkb-work .mkb-number-pair{min-width:0}.mkb-work .mkb-secondary small{display:block}",
    ".mkb-goal{display:flex;align-items:center;justify-content:center;gap:3px 7px;flex-wrap:wrap;width:100%;margin-top:4px;font-size:11px;line-height:1.35;--mkp-goal-fill:#63748c}",
    ".mkb-goal-met{--mkp-goal-fill:#147148}.mkb-goal-near{--mkp-goal-fill:#955c08}.mkb-goal-miss{--mkp-goal-fill:#ac3047}",
    ".mkb-goal-badge{padding:1px 6px;border-radius:7px;font-weight:720;background:#eef2f7;color:#364760}",
    ".mkb-goal-met .mkb-goal-badge{background:#e0f4ea;color:#145e3c}.mkb-goal-near .mkb-goal-badge{background:#fff0d3;color:#714506}.mkb-goal-miss .mkb-goal-badge{background:#fde8ec;color:#871d33}",
    ".mkb-goal-number,.mkb-compare{color:var(--mkp-label-color,#4c617d);overflow-wrap:anywhere}",
    ".mv28 .mv28-line.mkb-compare{display:flex;align-self:stretch}.mkb-compare{display:block;flex:none;align-self:center;max-width:100%;text-align:center;font-size:12px;margin-top:2px;line-height:1.2;overflow-wrap:anywhere}.mkb-compare>bdi:first-of-type{font-weight:700;font-variant-numeric:tabular-nums}.mkb-compare-delta{font-weight:700}",
    ".mkb-goal-track{position:relative;height:6px;width:calc(100% - 4px);margin:2px;background:#e4eaf3;border-radius:3px;display:block;flex:0 0 calc(100% - 4px);min-width:0;box-sizing:border-box}",
    ".mkb-goal-fill,.mkb-goal-marker,.mkb-goal-zero{position:absolute;display:block}.mkb-goal-fill{top:0;height:100%;background:var(--mkp-goal-fill)}",
    ".mkb-goal-marker,.mkb-goal-zero{width:2px;transform:translateX(-50%)}.mkb-goal-marker{top:-2px;bottom:-2px;background:#192846}.mkb-goal-zero{top:0;height:100%;background:#90a1ba}",
    ".mkb-hide-preview{opacity:.64}.mkb-hide-badge{font-size:11px;border-radius:4px;background:#fff0cc;color:#553a04;padding:1px 5px}",
    ".mkb-tile:focus-visible,.mkb-edit:focus-visible{outline:2px solid #145dc4;outline-offset:-3px}",
    ".mkb-tile.mkb-selected{box-shadow:inset 0 0 0 2px #26864a}",
    ".mkb-selected-mark{font-size:12px;color:#18713a;font-weight:700}",
    ".mkb-status,.mkb-period{font-size:12px;line-height:1.3}",
    ".mkb-value{unicode-bidi:isolate}",
    ".mkb-edit{border:1px solid #b7c5d8;border-radius:6px;padding:5px 9px;background:#fff;color:#172f54;cursor:pointer}",
    ".mkb-tools{display:flex;align-items:center;gap:6px;flex-wrap:wrap}",
    ".mkb-tooltip{font-size:12px;white-space:normal;overflow-wrap:anywhere;margin:4px 0}",
    ".mkb-modal button:focus-visible,.mkb-modal input:focus-visible{outline:2px solid #1766d1;outline-offset:2px}",
    ".mkb-modal{position:fixed;top:0;right:0;bottom:0;left:0;box-sizing:border-box;width:min(680px,calc(100vw - 32px));max-height:calc(100vh - 38px);max-height:calc(100dvh - 38px);margin:auto;padding:0;border:1px solid #cfdaea;border-radius:16px;color:#172f54;background:#fff;box-shadow:0 24px 90px #142a5260;font:14px/1.45 system-ui}",
    ".mkb-modal:not([open]){display:none}",
    ".mkb-modal[open]{display:flex;flex-direction:column;overflow:hidden}",
    ".mkb-modal::backdrop{background:#10264477}",
    ".mkb-modal-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:18px 20px;background:#eef4ff;border-bottom:1px solid #d8e3f2}",
    ".mkb-modal-title{margin:0;font-size:20px;font-weight:750}",
    ".mkb-modal-hint{margin:4px 0 0;color:#48627f;font-size:13px}",
    ".mkb-modal-close{border:1px solid #c2d1e7;border-radius:8px;background:white;color:#17355d;font:20px/1 system-ui;width:32px;height:32px;cursor:pointer;flex:none}",
    ".mkb-modal-body{min-height:0;overflow:auto;overscroll-behavior:contain;padding:15px 20px}",
    ".mkb-modal-search{box-sizing:border-box;width:100%;padding:8px 10px;border:1px solid #b7c8de;border-radius:7px;font:inherit;color:inherit}",
    ".mkb-modal-section{font-size:13px;font-weight:750;margin:14px 0 6px;color:#365674}",
    ".mkb-modal-list{display:grid;gap:5px;margin:0;padding:0;list-style:none}",
    ".mkb-modal-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 8px;border:1px solid #dce5f1;border-radius:8px;min-width:0}",
    ".mkb-modal-row[hidden],.mkb-no-match[hidden]{display:none}",
    ".mkb-modal-row.mkb-current{border-color:#4482ca;background:#eef6ff}",
    ".mkb-modal-name{min-width:0;overflow-wrap:anywhere;unicode-bidi:isolate}",
    ".mkb-order{display:inline-block;padding:1px 5px;margin-inline-end:5px;border-radius:4px;background:#e9eff8;font-size:11px;font-weight:700}",
    ".mkb-modal .mkb-edit{flex:none}.mkb-modal .mkb-edit:disabled{opacity:.55;cursor:not-allowed}",
    ".mkb-import{margin-top:16px;border:1px solid #d1dff0;border-radius:9px;background:#f7faff;padding:10px}",
    ".mkb-import summary{cursor:pointer;font-weight:750}",
    ".mkb-import-toolbar{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}",
    ".mkb-import-toolbar input{direction:ltr;flex:1;min-width:125px}",
    ".mkb-import-list{display:grid;gap:4px;margin:7px 0;max-height:40dvh;overflow:auto}",
    ".mkb-import-row{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:8px;padding:5px 7px;border:1px solid #dce5f1;border-radius:6px;background:#fff;align-items:start}",
    ".mkb-import [data-native-pair-wrap][hidden]{display:none!important}",
    ".mkb-import-row[hidden]{display:none}.mkb-import-row span,.mkb-import-row small{overflow-wrap:anywhere}",
    ".mkb-import-row small{grid-column:2;font-size:11px;color:#496683}",
    ".mkb-diagnostics,.mkb-studio{margin-top:14px;padding:10px;border-radius:10px;border:1px solid #d6e2f2;background:#fbfdff}",
    ".mkb-diagnostics summary,.mkb-studio summary{cursor:pointer;font-weight:750}",
    ".mkb-studio-top,.mkb-studio-actions{display:flex;gap:7px;flex-wrap:wrap;margin-block:9px}",
    ".mkb-studio select{max-width:100%;font:inherit;padding:3px;border:1px solid #b7c8de;border-radius:5px;background:white;color:#172f54}",
    ".mkb-studio-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}",
    ".mkb-studio-controls,.mkb-studio-sample{min-width:0;padding:8px;border:1px solid #dce5f1;border-radius:8px}",
    ".mkb-studio-controls label{display:flex;align-items:center;justify-content:space-between;gap:5px;font-size:12px;min-height:28px}",
    ".mkb-studio-controls input[type=range]{width:min(96px,38%)}.mkb-studio-controls output{color:#537296;font-variant-numeric:tabular-nums}",
    ".mkb-studio-sample{background:#eff4fb}.mkb-studio-sample p{font-weight:750;margin:4px 0}.mkb-studio-sample small{display:block;margin-top:5px;color:#3b5779}",
    ".mkb-studio-sample .mkb-tile{min-height:92px}.mkb-studio-code{display:block;margin-top:10px}",
    ".mkb-studio-code textarea{box-sizing:border-box;display:block;width:100%;padding:6px;resize:vertical;border:1px solid #b7c8de;border-radius:5px;font:12px/1.35 monospace}",
    ".mkb-studio-code textarea[aria-invalid=true]{border-color:#a72b34}.mkb-studio-status{margin:4px 0;color:#375e88;min-height:16px;font-size:12px}",
    ".mkb-edit.mkb-primary{background:#174d91;color:#fff}",
    "@media(max-width:500px){.mkb-studio-grid{grid-template-columns:1fr}}",
    ".mkb-legacy-options{border:1px solid #d8e4f3;background:#fff;border-radius:6px;padding:7px;margin-block:7px;font-size:12px}",
    ".mkb-legacy-options[hidden],.mkb-legacy-options pre[hidden]{display:none}",
    ".mkb-legacy-options label{display:block}.mkb-legacy-options p{margin:0 0 4px}.mkb-legacy-options pre{max-height:100px;overflow:auto;white-space:pre-wrap}",
    ".mkb-icons{margin-top:12px;padding:10px;border-radius:9px;border:1px solid #d5e0ef;background:#f7faff}",
    ".mkb-icons summary{cursor:pointer;font-weight:750}",
    ".mkb-icons-toolbar{display:flex;gap:5px 9px;flex-wrap:wrap;align-items:center;margin-block:7px;font-size:12px}",
    ".mkb-icons-toolbar select{width:min(100%,195px);padding:5px;border:1px solid #adc0dd;border-radius:5px;background:#fff;color:#17355d}",
    ".mkb-icons-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(76px,1fr));gap:5px;max-height:240px;overflow:auto;overscroll-behavior:contain;padding:3px}",
    ".mkb-icons-toolbar label{min-width:0;max-width:100%}.mkb-icons-toolbar button{max-width:100%;white-space:normal}.mkb-icon-preview{flex-wrap:wrap;min-width:0;overflow-wrap:anywhere}",
    "@media(max-width:540px){.mkb-icons-grid{grid-template-columns:repeat(auto-fill,minmax(min(100%,66px),1fr));max-height:min(210px,40dvh)}.mkb-icons-toolbar label{flex:1 1 145px}.mkb-icon-choice,.mkb-icons-toolbar button,.mkb-measure-actions .mkb-edit{min-height:42px}}",
    ".mkb-icon-choice{min-height:54px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;border:1px solid #d5e0ef;border-radius:6px;background:white;color:#184b82;cursor:pointer;min-width:0;font:10px/1.2 system-ui;overflow-wrap:anywhere}",
    ".mkb-icon-choice[aria-pressed=true]{background:#e3efff;border-color:#377cca}.mkb-icon-preview{display:flex;align-items:center;gap:5px}.mkb-icons-meta{margin:5px 0;color:#425d7d;font-size:12px}",
    ".mkb-measure-actions,.mkb-productivity{display:flex;align-items:center;gap:4px 6px;flex-wrap:wrap}",
    ".mkb-measure-actions{justify-content:flex-end;flex:none}.mkb-measure-actions .mkb-edit{padding:4px 6px}",
    ".mkb-style-target{flex:none;margin:0 4px}.mkb-productivity{margin:8px 0 5px;padding:7px;border-radius:6px;background:#f1f6fd;font-size:12px}",
    ".mkb-productivity [data-batch-status]{flex:1 0 100%;color:#3e5a7d}.mkb-productivity label{display:inline-flex;gap:4px;align-items:center}",
    "@media(max-width:540px){.mkb-measure-actions{flex:1 0 100%}.mkb-modal-row[data-measure]{flex-wrap:wrap}}",
    // Only live sheet groups inherit the sheet height. The editor has its own preview area.
    ".mkb-smart{container:mkp-space/size}",
    ".mkb-smart>:where(.mkb-group) .mkb-tile{container:mkp-card/inline-size;justify-content:safe center;min-height:64px;padding-block:5px}",
    ".mkb-smart>:where(.mkb-group) .mkb-card-wrap{min-height:64px}.mkb-smart>.mkb-group{min-height:auto}",
    ".mkb-smart>:where(.mkb-group) .mkb-tile .mkb-label,.mkb-smart>:where(.mkb-group) .mkb-tile .mkb-valrow,.mkb-smart>:where(.mkb-group) .mkb-tile .mkb-period{flex-shrink:0}",
    ".mkb-smart>:where(.mkb-group) .mkb-valrow{max-width:100%;width:max-content}",
    ".mkb-smart.mkb-tight>:where(.mkb-group) .mkb-valrow{--mkp-dense-max:31px}",
    ".mkb-smart.mkb-tight>:where(.mkb-group) .mkb-tile{padding-top:3px;padding-bottom:3px}",
    ".mkb-smart.mkb-tiny>:where(.mkb-group) .mkb-goal{font-size:10px;margin-top:2px}",
    ".mkb-smart.mkb-tiny>:where(.mkb-group) .mkb-valrow .mkb-icon{max-width:14px}",
    "@supports not (width:1cqi){.mkb-smart>:where(.mkb-group) .mkb-value{font-size:min(var(--mkp-value-size,var(--mkp-fit-config,32px)),var(--mkp-dense-max,120px))!important}.mkb-smart.mkb-tiny>:where(.mkb-group) .mkb-value{font-size:min(var(--mkp-value-size,var(--mkp-fit-config,32px)),18px)!important}}",
    "@supports (width:1cqi){.mkb-smart>:where(.mkb-group) .mkb-value{font-size:min(var(--mkp-value-size,var(--mkp-fit-config,32px)),max(12px,calc(144cqi / var(--mkp-chars,5))),var(--mkp-dense-max,120px))!important}}",
    ".mkb-smart>:where(.mkb-group) .mkb-valrow .mkb-icon{max-width:clamp(12px,11cqi,42px);height:auto}",
    ".mkb-smart>:where(.mkb-group) .mkb-title{flex-shrink:0}",
    ".mkb-smart>:where(.mkb-group) .mkb-grid{grid-auto-rows:minmax(64px,auto)}",
    ".mkb-smart>:where(.mkb-group) .mkb-card-wrap>.mkb-tile{padding-inline:25px}",
    ".mkb-smart.mkb-tight>:where(.mkb-group) .mkb-goal-delta{display:none}",
    ".mkb-smart.mkb-tiny>:where(.mkb-group) .mkb-spark{display:none}",
    ".mkb-smart.mkb-tiny>:where(.mkb-group) .mkb-valrow{--mkp-dense-max:25px}",
    "@container mkp-space (max-height:126px){.mkb-smart>:where(.mkb-group) .mkb-tile{padding-block:3px}.mkb-smart>:where(.mkb-group) .mkb-goal-delta{display:none}.mkb-smart>:where(.mkb-group) .mkb-valrow{--mkp-dense-max:32px}}",
    "@container mkp-space (max-height:93px){.mkb-smart>:where(.mkb-group) .mkb-spark{display:none}.mkb-smart>:where(.mkb-group) .mkb-valrow{--mkp-dense-max:25px}}",
    "@container mkp-card (max-width:170px){.mkb-smart>:where(.mkb-group) .mkb-valrow{gap:3px}.mkb-smart>:where(.mkb-group) .mkb-goal{font-size:10px;gap:2px 4px}.mkb-smart>:where(.mkb-group) .mkb-goal-delta{display:none}}",
    "@container mkp-card (max-width:120px){.mkb-smart>:where(.mkb-group) .mkb-valrow{gap:2px}.mkb-smart>:where(.mkb-group) .mkb-goal-track{height:4px}.mkb-smart>:where(.mkb-group) .mkb-goal-number{font-size:9px}}",
    ".mkb-root.mkb-strip301:not(.mkb-fit-row){padding-block:1px}",
    ".mkb-strip301>.mkb-fillh>.mkb-grid{align-content:stretch}",
    ".mkb-strip301>.mkb-fillh>.mkb-nowrap{min-height:min-content}",
    ".mkb-strip301:not(.mkb-tight)>.mkb-group .mkb-valrow{--mkp-dense-max:36px}",
    ".mkb-strip301>.mkb-group .mkb-goal{margin-top:2px;gap:2px 5px;line-height:1.18;flex:none}",
    ".mkb-strip301>.mkb-group .mkb-goal-track{height:5px;margin-block:2px}",
    ".mkb-strip301>.mkb-group .mkp-goal-percent{padding-block:1px;margin-block:0}",
    ".mkb-strip301>.mkb-group .mkb-value{line-height:1.1}",
    ".mkb-strip301>.mkb-group .mkb-label{line-height:1.15}",
    "@container mkp-card (min-width:245px){.mkb-strip301.mkb-room301>.mkb-group .mkb-goal-delta{display:inline}}",
    // Keep the chosen indicator. Compress whitespace first and reserve a line for the bar.
    ".mkb-goal:has(.mkb-goal-track){flex:none;box-sizing:border-box}",
    ".mkb-smart.mkb-tiny>.mkb-group .mkb-goal{gap:1px 4px;line-height:1.1;margin-top:1px}",
    ".mkb-smart.mkb-tiny>.mkb-group .mkb-goal-track{height:4px;margin-block:2px}",
    ".mkb-smart.mkb-tiny>.mkb-group .mkp-goal-percent{padding-block:0;font-size:10px;margin-block:0}",
    ".mkb-smart.mkb-tiny>.mkb-group .mkb-tile:has(.mkb-goal-track) .mkb-valrow{--mkp-dense-max:20px}",
    ".mkb-smart.mkb-tiny>.mkb-group .mkb-tile:has(.mkb-goal-track) .mkb-value{line-height:1.05}",
    ".mkb-smart.mkb-tiny>.mkb-group .mkb-tile:has(.mkb-goal-track) .mkb-compare{font-size:10px;margin-top:1px;line-height:1.1}",
    ".mkb-smart.mkb-tiny>.mkb-group .mkb-tile:has(.mkb-goal-track) .mkb-label{margin-block:0;line-height:1.05}",
    "@container mkp-space (max-height:76px){.mkb-smart>.mkb-group .mkb-tile:has(.mkb-goal-track) .mkb-valrow{--mkp-dense-max:16px}.mkb-smart>.mkb-group .mkb-tile:has(.mkb-goal-track) .mkb-label{font-size:min(13px,1em)!important}}",
    ".mkb-modal-foot{padding:9px 20px;border-top:1px solid #dce5f1;font-size:12px;color:#426084}",
    "@media(max-width:480px){.mkb-modal-head,.mkb-modal-body,.mkb-modal-foot{padding-inline:12px}.mkb-modal-row{gap:5px}}",
    ".mkb-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,var(--mkp-grid-min,140px)),1fr));align-items:stretch;align-content:start}",
    ".mkb-root bdi{unicode-bidi:isolate}",
    ".mkb-tile.mkb-click:hover{filter:brightness(0.96)}",
    ".mkb-label,.mkb-sub{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;line-height:1.2}",
    ".mkb-sub{opacity:.7}",
    ".mkb-valrow{display:flex;align-items:center;justify-content:center;gap:6px;max-width:100%}",
    ".mkb-value{white-space:nowrap;font-weight:600;line-height:1.2;overflow:hidden;text-overflow:ellipsis}",
    ".mkb-icon{flex:0 0 auto;display:block}",
    ".mkb-spark{display:block;width:100%;margin-top:6px;overflow:visible}",
    ".mkb-modal[data-editing]{width:min(1040px,calc(100vw - 32px));height:min(810px,calc(100vh - 36px));height:min(810px,calc(100dvh - 36px));background:#f5f8fc;isolation:isolate}",
    ".mkb-modal[data-editing] .mkb-modal-head{background:#122f4c;padding:14px 20px;border:none}",
    ".mkb-modal[data-editing] .mkb-modal-title{color:#fff;font-size:21px}",
    ".mkb-modal[data-editing] .mkb-modal-hint{color:#c7dae9;font-size:13px;margin:3px 0 0}",
    ".mkb-modal[data-editing] .mkb-modal-close{background:#244661;border-color:#587188;color:white}",
    ".mkb-modal[data-editing] .mkb-modal-body{display:flex;flex:1;flex-direction:column;overflow:auto;padding:0}",
    ".mkb-modal[data-editing] .mkb-work{display:flex;flex:1;flex-direction:column;min-height:0;min-width:0;font:14px/1.4 \"Segoe UI\",Arial,sans-serif;color:#1a3454}",
    ".mkb-work .mkb-nav{padding:8px 18px 2px;margin:0;background:white;flex:none}",
    ".mkb-work .mkb-nav [data-w-count]{text-align:start;border-inline-start:1px solid #cfdeed;padding-inline-start:14px;margin-inline-start:14px}",
    ".mkb-work .mkb-nav [data-w-back]{font-size:13px}",
    ".mkx-top{background:white;padding:8px 18px 0;border-bottom:1px solid #d5dfeb;flex:none}",
    ".mkx-select,.mkx-switch,.mkx-tabs,.mkx-line,.mkx-eyebrow,.mkx-control,.mkx-check{display:flex;align-items:center;min-width:0}",
    ".mkx-select{justify-content:space-between;margin-bottom:8px}",
    ".mkx-select label{display:flex;align-items:center;font-weight:600;min-width:0;white-space:nowrap;flex:1}",
    ".mkx-select select,.mkx-field select,.mkx-field input,.mkx-field textarea,.mkb-work .mkx-field textarea{display:block;background:#fff;color:#193856;box-sizing:border-box;border:1px solid #bccfdf;border-radius:8px;padding:8px 10px;font:14px/1.4 \"Segoe UI\",Arial,sans-serif;min-width:0;width:100%;max-width:100%;margin:5px 0 0}",
    ".mkx-select select{flex:1;max-width:415px;font-weight:600;margin:0 12px;cursor:pointer}",
    ".mkx-switch{padding:3px;background:#edf2f8;border-radius:10px;flex:none}",
    ".mkx-switch .mkb-edit{padding:5px 14px;border:none;background:transparent;color:#54708a;min-height:28px}",
    ".mkx-switch .mkb-edit[aria-pressed=true]{background:#fff;box-shadow:0 1px 4px #19395726;color:#0a5d5a}",
    ".mkx-tabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr))}",
    ".mkx-tabs button{display:flex;align-items:center;justify-content:center;padding:12px 2px;border:0;border-bottom:3px solid transparent;background:none;cursor:pointer;color:#48617a;font:600 14px/1.4 \"Segoe UI\",Arial,sans-serif;border-radius:7px 7px 0 0}",
    ".mkx-tabs button span{margin-inline-start:7px}",
    ".mkx-tabs button:hover{background:#f2f6fa}",
    ".mkx-tabs [aria-pressed=true]{background:#eaf7f5;color:#006c63;border-color:#007c72}",
    ".mkx-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(244px,31%);grid-template-rows:minmax(0,1fr);min-height:0;flex:1;overflow:hidden}",
    ".mkx-scroll,.mkx-sample{min-width:0;min-height:0;overflow:auto;padding:16px 18px;overscroll-behavior:contain;scroll-padding:12px}",
    ".mkx-sample{background:#edf3f9;border-inline-start:1px solid #d7e2ee;padding:20px}",
    ".mkx-eyebrow{font-weight:700;color:#36546f;margin-bottom:13px}",
    ".mkx-eyebrow svg{margin-inline-end:7px}",
    ".mkx-sample [data-w-card]{border-radius:12px;background:#fff;box-shadow:0 4px 16px #1234560e;overflow:hidden}",
    ".mkx-sample .mkb-tile{min-height:136px;width:100%}",
    ".mkx-sample .mkx-label{font-size:14px;font-weight:600;max-width:100%;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}",
    ".mkx-sample .mkb-valrow{margin-block:5px;min-width:0}",
    ".mkx-sample .mkb-valrow svg{margin-inline-end:6px}",
    ".mkx-sample p,.mkx-field small,.mkx-group p,.mkx-line span{font-size:12px;color:#516c85;line-height:1.5}",
    ".mkx-sample [data-w-tipnote]{background:#fff;border-radius:9px;padding:10px 12px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;margin-top:8px}",
    ".mkx-help{margin-top:18px;padding:14px;border-radius:10px;background:#fff;color:#2c516c;font-size:13px;line-height:1.65;border-inline-start:3px solid #21877e}",
    ".mkb-work .mkb-work-row[data-current=true]{border-color:#19887f;box-shadow:0 0 0 1px #19887f23}",
    ".mkb-work .mkb-work-row[data-current=true] .mkb-index{background:#00746a;color:white}",
    ".mkb-work .mkb-work-top [data-more]{cursor:pointer}",
    ".mkb-work [data-w-menu]{display:grid;position:absolute;z-index:6;background:white;border:1px solid #c8d9ea;padding:5px;box-shadow:0 8px 28px #102a4b2e;border-radius:12px;max-height:90%;max-width:90%;overflow:auto;min-width:168px}",
    ".mkb-work [data-w-menu] .mkb-edit{border:0;justify-content:flex-start}",
    ".mkb-work .mkb-work-foot{margin:0;padding:11px 18px;flex:none;max-height:38%;overflow:auto}",
    ".mkb-work .mkb-ask{margin:0;padding:10px 16px;position:static;flex:none}",
    ".mkx-group{background:white;padding:17px 20px;border-radius:12px;border:1px solid #d8e3ee;margin-bottom:12px;min-width:0;overflow-wrap:anywhere}",
    ".mkx-group h3{font:700 16px/1.3 Arial,sans-serif;margin:0 0 16px;color:#133454}",
    ".mkx-field{display:block;min-width:0;margin:12px 0;font-weight:600}",
    ".mkx-check{margin:12px 0 4px}",
    ".mkx-check input{margin-inline-end:6px!important}",
    ".mkx-field small{font-style:italic;color:#057366;margin-inline:4px}",
    ".mkb-work .mkx-field textarea[dir=ltr]{text-align:left;font:14px/1.45 Consolas,monospace}",
    ".mkb-work .mkx-field textarea[dir=auto]{text-align:start}",
    ".mkx-colors,.mkx-pictos{display:grid;gap:8px;grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:16px}",
    ".mkx-control{display:grid;grid-template-columns:1fr auto;gap:5px;padding:10px 0;font-size:14px;font-weight:600}",
    ".mkx-control input[type=range]{grid-column:1/3;width:100%;margin:4px 0;accent-color:#00766b;cursor:pointer;direction:ltr}",
    ".mkx-control output{color:#036960;font-weight:600;font-size:13px;direction:ltr}",
    ".mkx-colors .mkx-control{display:flex;flex-wrap:wrap;justify-content:space-between;background:#f5f8fb;padding:7px 11px;border-radius:8px}",
    ".mkx-colors input{cursor:pointer;width:40px;height:32px;background:white;border-radius:7px;border:1px solid #bacddd;padding:2px;max-width:100%}",
    ".mkx-group [data-w-csswarning]{color:#a42c2c}",
    ".mkx-line{justify-content:space-between;flex-wrap:wrap;gap:6px}",
    ".mkx-line bdi{overflow-wrap:anywhere;font-weight:600;flex:1}",
    ".mkx-pictos{grid-template-columns:repeat(auto-fit,minmax(42px,1fr));gap:6px}",
    ".mkx-pictos button{padding:8px 2px;background:white;border:1px solid #d1dfeb;border-radius:8px;display:flex;justify-content:center;cursor:pointer;color:#274969}",
    ".mkx-pictos button:hover,.mkx-pictos button[aria-pressed=true]{background:#daf5ed;color:#01675d;border-color:#13857a}",
    ".mkb-work .mkx-diff{display:grid;gap:5px;grid-template-columns:1fr 1fr}",
    ".mkx-diff b{grid-column:1/3}.mkx-diff del,.mkx-diff code{min-width:0}",
    ".mkb-work select:focus-visible,.mkb-work button:focus-visible{outline:2px solid #108176;outline-offset:1px}",
    "@media screen and (max-width:870px){.mkx-scroll,.mkx-sample{padding:10px}.mkx-layout{grid-template-columns:minmax(0,1fr) minmax(195px,29%)}.mkx-tabs button{font-size:13px}.mkx-tabs button span{margin-inline-start:4px}.mkb-work .mkb-work-top{flex-wrap:nowrap}.mkx-group{padding:12px}}",
    "@media screen and (max-width:730px){.mkx-layout{display:flex;flex-direction:column-reverse}.mkx-scroll{flex:1}.mkx-sample{flex:none;max-height:110px;box-sizing:border-box;display:flex;align-items:center;border:0;border-bottom:1px solid #d7e2ee;padding:7px 12px}.mkx-sample .mkb-tile{min-height:66px}.mkx-sample [data-w-card]{flex:1;min-width:0;max-height:94px;overflow:auto}.mkx-eyebrow{margin:0;margin-inline-end:10px;font-size:12px}.mkx-help,.mkx-sample p{display:none}.mkx-sample [data-w-tipnote]{max-width:30%;max-height:68px;overflow:auto;margin:0 6px}.mkx-tabs button{flex-direction:column;font-size:12px;padding:6px 0}.mkx-tabs button span{margin:3px 0 0}.mkx-select label{font-size:12px}.mkx-select select{margin:0 5px}.mkx-switch .mkb-edit{padding:4px 9px}.mkb-work .mkb-work-foot{padding:8px 10px}.mkx-top{padding:5px 10px 0}}",
    "@media screen and (max-width:540px){.mkb-modal[data-editing]{width:calc(100vw - 12px);max-width:calc(100vw - 12px);max-height:calc(100vh - 12px)}.mkb-modal[data-editing] .mkb-modal-head{padding:8px 10px}.mkb-modal[data-editing] .mkb-modal-title{font-size:17px}.mkb-modal[data-editing] .mkb-modal-hint,.mkx-eyebrow{display:none}.mkb-work .mkb-nav{padding:4px 9px}.mkx-top{padding:4px 6px 0}.mkx-switch .mkb-edit{font-size:11px;padding:3px 6px;min-height:24px}.mkx-select label{font-size:0}.mkx-select select{font-size:13px;margin-inline-start:0}.mkx-tabs{grid-template-columns:repeat(3,minmax(0,1fr))}.mkx-tabs button{flex-direction:row;justify-content:center;padding:5px 1px;font-size:11px}.mkx-tabs button span{margin:0 3px}.mkx-tabs button svg{width:13px}.mkx-scroll{padding:7px}.mkx-colors{grid-template-columns:repeat(auto-fit,minmax(80px,1fr))}.mkx-pictos{grid-template-columns:repeat(auto-fit,minmax(36px,1fr))}.mkx-group{padding:10px}.mkb-work .mkb-work-top [data-more]{padding-inline:2px}.mkx-sample{max-height:82px}.mkx-sample [data-w-card]{max-height:68px}.mkb-work .mkb-work-foot [data-w-state]{display:none}}",
    "@media screen and (max-height:550px){.mkb-modal[data-editing] .mkb-work{min-height:0}.mkb-modal[data-editing] .mkb-modal-head{padding-block:4px}.mkb-modal[data-editing] .mkb-modal-hint{display:none}.mkb-modal[data-editing] .mkx-top{max-height:36%;overflow:auto;padding-block:3px}.mkb-modal[data-editing] .mkb-work .mkb-work-foot{padding-block:4px}.mkb-modal[data-editing] .mkx-sample{padding-block:2px;max-height:100%}}",
    ".mkx-extra{font:12px/1.6 \"Segoe UI\",Arial,sans-serif;color:#44607d;overflow-wrap:anywhere;padding:4px 0}",
    ".mkb-work [data-w-card] .mkb-icon{height:auto}",
    ".mkb-work [data-w-scroll] .mkb-work-row:last-child{margin-bottom:0}",
    ".mkb-work [data-w-card]{border-radius:0;background:transparent;box-shadow:none;overflow:visible}",
    ".mkb-work .mkx-sample [data-w-card] .mkb-tile{box-shadow:0 4px 12px #2347690d}",
    "@media screen and (max-width:730px){.mkb-work .mkx-sample [data-w-card]{overflow:auto}}",
    ".mkb-work .mkx-sample [data-w-card] .mkb-tile{container:mkp-card/inline-size;min-width:0;justify-content:center}",
    ".mkb-work .mkx-sample [data-w-card] .mkb-goal-track{height:6px;margin-block:4px 3px}",
    ".mkx-sample .mkb-goal{gap:0}.mkx-sample .mkb-goal span.mkb-goal-number{margin:2px 4px}.mkx-sample .mkb-goal-badge{margin:2px}",
    ".mkx-control input[type=range]{-webkit-appearance:none;appearance:none;background:#d4e3ec;height:6px;border-radius:12px;margin:9px 0}",
    ".mkx-control input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:16px;height:16px;border-radius:50%;background:#00796c;border:2px solid white;box-shadow:0 0 0 1px #00796c}",
    ".mkx-colors input::-webkit-color-swatch{border:0;border-radius:4px}",
    ".mkx-colors input::-webkit-color-swatch-wrapper{padding:2px}",
    ".mkd-nav,.mkd-actions,.mkd-item,.mkd-import,.mkd-sizes,.mkd-hints{display:flex;align-items:center;flex-wrap:wrap}",
    ".mkd-nav{background:#e3ebf4;border-radius:10px;padding:4px;margin-bottom:12px}",
    ".mkd-nav button,.mkd-sizes button,.mkd-grid button,.mkd-hints button{font:600 13px/1.4 \"Segoe UI\",Arial,sans-serif;cursor:pointer;border:0;color:#38536e;min-width:0;white-space:normal}",
    ".mkd-nav button,.mkd-sizes button{flex:auto;background:transparent;padding:7px 10px;border-radius:7px}",
    ".mkd-nav [aria-pressed=true],.mkd-sizes [aria-pressed=true]{background:#fff;color:#006a62;box-shadow:0 1px 4px #324f711c}",
    ".mkd-nav button:hover,.mkd-sizes button:hover{color:#006d65;background:#f8fcff}",
    ".mkd-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:10px}",
    ".mkd-grid button{box-sizing:border-box;padding:4px 4px 6px;border:1px solid #d4e0ed;border-radius:11px;background:white;color:#354f70;overflow-wrap:anywhere}",
    ".mkd-grid button:hover{border-color:#18988c}",
    ".mkd-grid button[aria-pressed=true]{border-color:#007168;box-shadow:0 0 0 1px #007168;background:#f1fffb;color:#005f58}",
    ".mkd-mini{padding:12px 6px;display:block;font-size:18px;font-weight:700;margin-bottom:6px;border:1px solid transparent}",
    ".mkd-mini i{display:block;width:34%;margin:5px auto 0;height:3px;background:currentColor;opacity:.42;border-radius:5px}",
    ".mkd-gallery .mkx-line h3,.mkx-group .mkx-line h3{margin:0}",
    ".mkd-gallery .mkx-line .mkb-edit{border:0;background:#f1f5fa;color:#225476;min-height:28px}",
    ".mkd-format{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 14px;margin-bottom:6px}",
    ".mkd-format .mkx-control{background:#f1f6fa;padding:8px 12px;border-radius:7px;display:flex;flex-wrap:wrap;justify-content:space-between}",
    ".mkd-format input{width:38px;height:32px;border:1px solid #c6d8e6;border-radius:7px;background:white;cursor:pointer}",
    ".mkd-chip{flex:none;box-sizing:border-box;display:grid;place-items:center;width:47px;height:42px;border:1px solid transparent;border-radius:8px;margin-inline-end:10px;font-size:18px;font-weight:700}",
    ".mkd-actions .mkb-edit,.mkd-import .mkb-edit{margin:3px}",
    ".mkd-item,.mkd-import{border-top:1px solid #dce6f1;padding:11px 0}",
    ".mkd-item bdi,.mkd-import label{flex:1 1 115px;font-weight:600;overflow-wrap:anywhere}",
    ".mkd-import{margin-top:12px;padding:10px;border-radius:10px;background:#ebfaf6}",
    ".mkd-code{background:#122941;position:relative;border-radius:10px;overflow:hidden;max-width:100%;box-sizing:border-box;border:1px solid #26425e}",
    ".mkb-work .mkd-code pre,.mkb-work .mkd-code textarea{box-sizing:border-box;margin:0;border:0;border-radius:0;padding:14px 15px;font:14px/22px Consolas,\"Liberation Mono\",monospace;letter-spacing:0;text-indent:0;tab-size:2;font-variant-ligatures:none;white-space:pre;direction:ltr;unicode-bidi:plaintext;text-align:left;background:transparent;display:block;width:100%;max-width:100%;height:206px;min-height:0;resize:none;overflow:auto}",
    ".mkb-work .mkd-code pre{position:absolute;inset:0;top:0;left:0;pointer-events:none;color:#d3e4fd;overflow:hidden}",
    ".mkb-work .mkd-code textarea{position:relative;color:transparent;-webkit-text-fill-color:transparent;caret-color:white;outline:none}",
    ".mkb-work .mkd-code textarea::selection{background:#7eb8ef61}",
    ".mkb-work .mkd-code textarea::placeholder{color:#99b3c9;-webkit-text-fill-color:#99b3c9}",
    ".mkd-code:focus-within{border-color:#12958a;box-shadow:0 0 0 2px #8ad3ca}",
    ".mkd-key{color:#87e3d8}.mkd-val{color:#ffcd9c}.mkd-bad{color:#ffadb1;text-decoration:wavy underline #ff747b}",
    ".mkd-hints{padding:6px;margin-top:6px;border-radius:7px;background:#e8eff7;max-height:120px;overflow:auto}",
    ".mkd-hints button{padding:5px 8px;font:12px/1.3 Consolas,monospace;border-radius:5px;background:#fff;margin:2px;overflow-wrap:anywhere}",
    ".mkd-hints button[aria-pressed=true]{color:#fff;background:#006b63}",
    ".mkd-lint{font-size:13px;margin-top:9px;color:#176258;overflow-wrap:anywhere}",
    ".mkd-lint[data-invalid=true]{color:#a01b30}",
    ".mkd-sizes{direction:ltr;margin:0 0 14px;background:#dbe6f1;border-radius:9px;padding:3px}",
    ".mkd-sizes button{font-size:12px;padding:6px 4px;line-height:1.25}",
    ".mkd-stage{min-width:0;max-width:100%;overflow:auto;padding:5px 0 13px}",
    ".mkd-stage [data-w-card]{margin:auto}",
    ".mkb-work[data-wide=\"1\"] .mkx-layout{grid-template-columns:minmax(0,1fr) 410px}",
    ".mkb-work .mkx-scroll{scrollbar-gutter:stable}",
    "@media screen and (max-width:950px){.mkb-work[data-wide=\"1\"] .mkx-layout{grid-template-columns:minmax(0,1fr) minmax(210px,33%)}.mkd-grid{gap:5px}.mkd-mini{font-size:15px;padding:12px 1px}}",
    "@media screen and (max-width:730px){.mkd-stage{flex:1;width:100%;padding:0;max-height:100%}.mkd-sizes{flex:none;max-width:110px;margin:0 6px}.mkd-sizes button{width:50%;padding:4px 0}.mkd-nav button{font-size:12px;padding:6px}.mkx-sample .mkd-stage [data-w-card]{max-width:none;overflow:visible}.mkd-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}",
    "@media screen and (max-width:500px){.mkd-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.mkd-mini{padding:6px 1px}.mkd-sizes{max-width:82px;margin:0 3px}.mkd-sizes button{font-size:11px}.mkd-format .mkx-control{padding:4px}.mkd-format{gap:6px}.mkb-work .mkd-code textarea,.mkb-work .mkd-code pre{padding:10px 8px;font-size:13px}.mkd-nav button{font-size:11px;padding:6px 2px}}",
    "@media(forced-colors:active){.mkb-work .mkd-code textarea{color:CanvasText;-webkit-text-fill-color:CanvasText;caret-color:CanvasText}.mkb-work .mkd-code pre{visibility:hidden}}",
  ].join("")+".mkb-work .mkx-sample{background:#f0f5fa;padding:16px}\n.mkb-work .mkx-tabs button{font-weight:600}\n.mkb-work .mkx-tabs [aria-pressed=true]{background:#e3f5f2;color:#005e57;border-color:#00786e}\n.mkb-work .mkb-work-row[data-current=true]{background:#f5fcfb;border-color:#12867e}\n.mkb-work .mkx-sample [data-w-card] :is(.mkx-label,.mkb-value,.mg29-label,.mg29-number,[data-mv-part],.mg29-track,.mkb-valrow svg){cursor:pointer}\n.mkb-work [data-w-card] :is(.mkx-label,.mkb-value,.mg29-label,.mg29-number,[data-mv-part],.mg29-track):hover{outline:2px dashed #00857d;outline-offset:2px}\n.mkb-work .m30-nav{margin-top:10px}\n.mkb-work .m30-nav small{font-size:12px;color:#405c74}\n.mkb-work .m30-nav div{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin-top:6px;border:1px solid #ccdae6;border-radius:8px;overflow:hidden}\n.mkb-work .m30-nav button,.mkb-work .m30-check button,.mkb-work .m30-example button{cursor:pointer;white-space:normal;font-weight:600;line-height:1.45;font-family:inherit;font-size:12px;color:#095c69;background:white;min-height:30px;padding:5px;border:0}\n.mkb-work .m30-nav button+button{border-inline-start:1px solid #dae3e9}\n.mkb-work .m30-check{background:white;border:1px solid #d8e4ec;border-radius:10px;margin-top:13px;padding:11px 12px;font-size:12px;overflow-wrap:anywhere}\n.mkb-work .m30-meta{display:flex;justify-content:space-between;align-items:center;color:#1a3954;gap:6px;margin-bottom:7px}\n.mkb-work .m30-meta bdi{background:#edf3f8;max-width:55%;padding:2px 7px;border-radius:5px}\n.mkb-work .m30-pass{color:#006959}\n.mkb-work .m30-check button{display:block;text-align:start;border-radius:5px;width:100%;margin-top:5px;padding:6px 8px;background:#edf5fa}\n.mkb-work .m30-check button[data-fix30]{color:#804812;background:#fff3dd}\n.mkb-work .m30-example{margin:8px 0 6px;font-size:12px;min-width:0}\n.mkb-work .m30-example summary{color:#006d65;cursor:pointer;font-weight:600;padding:4px 0}\n.mkb-work .m30-example div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(134px,100%),1fr));gap:6px;padding:9px;background:#edf5fa;border-radius:9px;margin-top:6px;align-items:center}\n.mkb-work .m30-example :is(select,input){min-height:32px;border:1px solid #bacfda;background:white;border-radius:6px;min-width:0;width:100%;color:#173550;box-sizing:border-box;font-size:13px;padding:4px}\n.mkb-work .m30-example code{grid-column:1/-1;overflow-wrap:anywhere;text-align:left;color:#0c455f}\n.mkb-work .m30-example button{grid-column:1/-1;color:white;background:#006c65;border-radius:6px}\n.mkb-work .m30-example button:disabled{opacity:.6}\n.mkb-work .m30-check button:hover,.mkb-work .m30-nav button:hover{background:#dbf3ef;color:#004e49}\n.mkb-work :is(.m30-nav,.m30-check,.m30-example) :focus{outline:2px solid #147699;outline-offset:-2px}\n.mkb-work [data-w-compare30]{cursor:pointer;width:100%;border:1px solid #b5ccd9;font-size:13px;background:white;color:#184766;border-radius:7px;padding:6px 8px;margin:0 0 8px;font-weight:600}\n.mkb-work [data-w-compare30][aria-pressed=true]{background:#11334f;color:white}\n.mkb-work [data-w-compare30][aria-pressed=true]+.mkd-stage{outline:2px solid #184766;border-radius:8px}\n";

  // ---------- Icons ----------
  var ICONS = {
    "up":         { d: "M12 4l-8 8h6v8h4v-8h6z" },
    "down":       { d: "M12 20l8-8h-6V4h-4v8H4z" },
    "right":      { d: "M20 12l-8-8v6H4v4h8v6z" },
    "up-right":   { d: "M12 4l-8 8h6v8h4v-8h6z", rot: 45 },
    "down-right": { d: "M12 20l8-8h-6V4h-4v8H4z", rot: -45 },
    "tri-up":     { d: "M12 5l9 15H3z" },
    "tri-down":   { d: "M12 19L3 4h18z" },
    "check":      { d: "M9 16.2l-3.5-3.5L4 14.2l5 5 11-11-1.5-1.5z" },
    "cross":      { d: "M19 6.4L17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z" },
    "warning":    { d: "M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z" },
    "circle":     { d: "M12 4a8 8 0 100 16 8 8 0 000-16z" },
    "star":       { d: "M12 17.3l6.2 3.7-1.6-7 5.4-4.7-7.2-.6L12 2 9.2 8.7 2 9.3l5.4 4.7-1.6 7z" }
  };

  var ICON_ALIASES = {
    "up": "up", "arrow-up": "up", "\u2191": "up",
    "down": "down", "arrow-down": "down", "\u2193": "down",
    "right": "right", "flat": "right", "neutral": "right", "same": "right", "\u2192": "right",
    "up-right": "up-right", "upright": "up-right", "\u2197": "up-right",
    "down-right": "down-right", "downright": "down-right", "\u2198": "down-right",
    "tri-up": "tri-up", "triangle-up": "tri-up", "\u25B2": "tri-up",
    "tri-down": "tri-down", "triangle-down": "tri-down", "\u25BC": "tri-down",
    "check": "check", "ok": "check", "good": "check", "\u2713": "check",
    "cross": "cross", "bad": "cross", "x": "cross", "\u2717": "cross",
    "warning": "warning", "warn": "warning",
    "circle": "circle", "dot": "circle",
    "star": "star"
  };

  function hasLucide(id){return Object.prototype.hasOwnProperty.call(LUCIDE,id);}
  function cleanIcon(s){
    if(s==="none"||s==="")return s;
    if(typeof s==="string"&&s.indexOf("lucide:")===0&&hasLucide(s.slice(7)))return s;
    if(typeof s==="string"&&Object.prototype.hasOwnProperty.call(ICONS,s))return s;
    return null;
  }
  var ICON_TOPICS={
    charts:"chart graph gauge trending table chart histogram database pie calculator target spreadsheet activity",
    buildings:"building house home construction factory warehouse office school hospital map brick crane",
    money:"money finance wallet cash bank banknote coin currency credit payment receipt dollar calculator",
    people:"person people user team family identity contact network access",
    alerts:"check alert alarm warning status error info badge shield success risk bell",
    arrows:"arrow direction navigation undo forward up down route way compass move",
    tools:"tool bag hammer pencil settings wrench bolt screw clipboard repair",legacy:"mkp builtin"
  };
  var ICON_SYNONYMS={
    "budget":"wallet banknote coins calculator piggy","תקציב":"wallet banknote coins calculator piggy",
    "הוצאות":"receipt credit wallet","הכנסות":"coins banknote trending","שיכון":"house home building",
    "revenu":"banknote coins","depense":"credit receipt wallet","housing":"house building home",
    "maison":"house home","logement":"home house building","batiment":"building office","argent":"money banknote wallet",
    "graphique":"chart graph","tendance":"trending","alerte":"alert warning","validation":"check","objectif":"target goal",
    "travaux":"construction hammer","chantier":"construction building","equipe":"users people","carte":"map card","dossier":"folder file",
    "דירה":"house home","בית":"house home","בניין":"building","בנייה":"construction","גרף":"chart graph","נתונים":"data database",
    "כסף":"money wallet","יעד":"target","התראה":"alert bell","וי":"check","אזהרה":"warning alert","אנשים":"users people","תיק":"folder",
    "דוח":"file chart","חץ":"arrow","עלייה":"trending up","ירידה":"trending down","מפה":"map"
  };
  var searchCatalog;
  function iconSearchText(x) {
    return String(x||"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f\u0591-\u05bd\u05bf-\u05c7]/g,"").replace(/[-_]+/g," ").trim();
  }
  function searchIcons(query,topic){
    if(!searchCatalog)searchCatalog=Object.keys(LUCIDE).map(function(id){
      return {key:"lucide:"+id,id:id,term:iconSearchText(id),hay:iconSearchText(id+" "+LUCIDE[id][1]),original:false};
    }).concat(Object.keys(ICONS).map(function(id){
      return {key:id,id:id+" (classic)",term:iconSearchText(id),hay:iconSearchText(id+" mkp builtin status arrow check"),original:true};
    }));
    var q=iconSearchText(query).slice(0,100), terms=q.split(/\s+/).filter(Boolean).slice(0,7);
    var synonyms=terms.map(function(word){return Object.prototype.hasOwnProperty.call(ICON_SYNONYMS,word)?ICON_SYNONYMS[word].split(" "):[word];});
    var cat=Object.prototype.hasOwnProperty.call(ICON_TOPICS,topic)?ICON_TOPICS[topic].split(" "):null;
    var group=searchCatalog.filter(function(e){
      return (!cat||cat.some(function(w){return e.hay.indexOf(w)>=0;}))&&
        synonyms.every(function(options){return options.some(function(w){return e.hay.indexOf(w)>=0;});});
    });
    if(terms.length)group.sort(function(a,b){
      function relevance(e) {
        if(e.term===q)return 0;
        if(e.term.indexOf(q)===0)return 1;
        if(synonyms.every(function(options){return options.some(function(w){return e.term.indexOf(w)>=0;});}))return 2;
        return 3;
      }
      return relevance(a)-relevance(b)||Number(a.original)-Number(b.original)||a.id.localeCompare(b.id);
    });
    return group;
  }
  function iconsMarkup(measures,heb){
    function word(en,he){return heb?he:en;}
    function opt(v,label){return '<option value="'+v+'">'+esc(label)+'</option>';}
    return '<details class="mkb-icons"><summary>'+word("Icon library","ספריית סמלים")+' · '+(Object.keys(LUCIDE).length+Object.keys(ICONS).length)+'</summary>'+
      '<div class="mkb-icons-toolbar"><label>'+word("Apply to","החל על")+' <select data-icon-scope>'+
        opt("-1",word("Object default","ברירת מחדל לאובייקט"))+measures.map(function(m,i){return opt(i,(i+1)+". "+(m.qFallbackTitle||"#"+(i+1)));}).join("")+
      '</select></label><label>'+word("Category","קטגוריה")+' <select data-icon-topic>'+
      opt("all",word("All","הכל"))+opt("charts",word("Charts and data","גרפים ונתונים"))+opt("buildings",word("Buildings","מבנים"))+
      opt("money",word("Finance","כספים"))+opt("people",word("People","אנשים"))+opt("alerts",word("Status","מצב"))+
      opt("arrows",word("Arrows","חצים"))+opt("tools",word("Tools","כלים"))+opt("legacy",word("Classic","קלאסי"))+'</select></label></div>'+
      '<input data-icon-query type="search" class="mkb-modal-search" autocomplete="off" aria-label="'+word("Search icons","חפש סמל")+
      '" placeholder="'+word("Search: house, budget, check…","חפש: בית, כסף, וי…")+'">'+
      '<p class="mkb-icons-meta" data-icon-count aria-live="polite"></p><div class="mkb-icons-grid" data-icon-grid></div>'+
      '<div class="mkb-icons-toolbar"><button type="button" class="mkb-edit" data-icon-prev hidden>'+word("Previous","הקודם")+
      '</button><button type="button" class="mkb-edit" data-icon-more hidden>'+word("Next","הבא")+'</button></div>'+
      '<div class="mkb-icons-toolbar"><span class="mkb-icon-preview" data-icon-preview></span>'+
      '<button type="button" class="mkb-edit" data-icon-reset>'+word("Inherit existing icon","השתמש בברירת המחדל")+
      '</button><button type="button" class="mkb-edit" data-icon-none>'+word("No icon","ללא סמל")+
      '</button><button type="button" class="mkb-edit mkb-primary" data-icon-save disabled>'+word("Apply icon","שמור סמל")+
      '</button></div><p data-icon-status class="mkb-icons-meta" role="status"></p></details>';
  }
  function mountIconLibrary(dialog,self,expected,p,current,heb,change,restored){
    var section=dialog.querySelector(".mkb-icons");if(!section)return;
    function e(k){return section.querySelector("[data-icon-"+k+"]");}
    function word(en,he){return heb?he:en;}
    var query=e("query"),topic=e("topic"),scope=e("scope"),grid=e("grid"),more=e("more"),prev=e("prev"),preview=e("preview"),
      count=e("count"),save=e("save"),status=e("status"),reset=e("reset"),none=e("none");
    if(!query||!topic||!scope||!grid||!more||!prev||!preview||!count||!save||!status||!reset||!none)return;
    var defs=expected.qHyperCubeDef&&expected.qHyperCubeDef.qMeasures||[], page=0, perPage=36, timer=null,
      value="", original="", busy=false, bound=false, lastKey=null, lastHits=[];
    if(restored){
      query.value=restored.query;topic.value=restored.topic;scope.value=restored.scope;
      if(!scope.value)scope.value="-1";
      page=Math.max(0,Math.min(Number(restored.page)||0,100));
    }
    function live(){return current()&&dialog.open&&mode(self)==="edit";}
    function countToShow(){
      var k=topic.value+"\u0000"+query.value;
      if(k!==lastKey){lastKey=k;lastHits=searchIcons(query.value,topic.value);}
      return lastHits;
    }
    function draw(){
      if(!bound)return;
      var matches=countToShow();
      page=Math.max(0,Math.min(page,Math.ceil(matches.length/perPage)-1));
      section.dataset.page=String(page);
      var from=page*perPage,shown=matches.slice(from,from+perPage);
      grid.innerHTML=shown.map(function(item){
        return '<button type="button" class="mkb-icon-choice" data-symbol="'+item.key+'" title="'+item.id+'" aria-label="'+item.id+
          '" aria-pressed="'+(value===item.key)+'">'+iconSvg(item.key,22,"#184b82")+'<span>'+item.id+'</span></button>';
      }).join("");
      count.textContent=matches.length?(from+1)+"–"+(from+shown.length)+" / "+matches.length:word("No matching icons","לא נמצאו סמלים");
      prev.hidden=page===0;more.hidden=from+shown.length>=matches.length;
    }
    function update(){
      var i=Number(scope.value), d=defs[i]&&defs[i].qDef||{};
      var overridden=cleanIcon(value);
      var symbol=staticIcon(p,d,d.mkbIcon,i,overridden);
      var label=overridden==="none"?word("No icon","ללא סמל"):symbol||word("No inherited icon","אין סמל בירושה");
      preview.innerHTML=(symbol&&symbol!=="none"?iconSvg(symbol,24,"#184b82"):"")+
        '<bdi>'+esc(label)+(!overridden&&symbol?esc(word(" (inherited)"," (בירושה)")):"")+'</bdi>';
      save.disabled=busy||value===original;scope.disabled=busy;reset.disabled=busy;none.disabled=busy;
      if(bound)grid.querySelectorAll("[data-symbol]").forEach(function(button){button.setAttribute("aria-pressed",String(button.dataset.symbol===value));});
    }
    function load(){
      var i=Number(scope.value),d=defs[i]&&defs[i].qDef||{};
      original=value=cleanIcon(i===-1?p.mkpCatalogIcon:d.mkpCatalogIcon)||"";
      delete section.dataset.iconSaved;status.textContent="";update();
    }
    section.addEventListener("toggle",function(){if(section.open&&!bound){bound=true;draw();}});
    function filter(){
      page=0;clearTimeout(timer);
      timer=setTimeout(function(){if(live())draw();},100);
    }
    query.addEventListener("input",filter);topic.addEventListener("change",filter);scope.addEventListener("change",load);
    query.addEventListener("keydown",function(event){
      if(event.key!=="ArrowDown"||event.isComposing)return;
      clearTimeout(timer);draw();
      var hit=grid.querySelector("button[data-symbol]");
      if(hit){event.preventDefault();hit.focus();}
    });
    dialog.querySelectorAll("[data-icon-jump]").forEach(function(button){
      button.addEventListener("click",function(event){
        event.stopPropagation();if(!live()||busy)return;
        var target=button.getAttribute("data-icon-jump");
        if(scope.value!==target){scope.value=target;load();}
        section.open=true;
        query.focus();
      });
    });
    dialog.addEventListener("close",function(){clearTimeout(timer);});
    prev.addEventListener("click",function(){clearTimeout(timer);page--;draw();grid.scrollTop=0;});
    more.addEventListener("click",function(){clearTimeout(timer);page++;draw();grid.scrollTop=0;});
    grid.addEventListener("click",function(event){
      var button=event.target.closest&&event.target.closest("button[data-symbol]");
      if(!button||!grid.contains(button)||busy)return;
      var id=cleanIcon(button.dataset.symbol);
      if(id){value=id;status.textContent="";update();}
    });
    reset.addEventListener("click",function(){value="";update();});
    none.addEventListener("click",function(){value="none";update();});
    save.addEventListener("click",function(event){
      event.stopPropagation();if(!live()||save.disabled)return;
      var selected=value;
      busy=true;section.dataset.iconSaving="true";update();
      Promise.resolve(change("icon",{index:Number(scope.value),value:selected})).then(function(ok){
        busy=false;delete section.dataset.iconSaving;
        if(live()){
          if(ok){original=selected;section.dataset.iconSaved=selected;status.textContent=word("Icon saved.","הסמל נשמר.");}
          else status.textContent=word("Not saved. Reopen the manager.","לא נשמר. פתח מחדש.");
          update();
        }
      },function(){busy=false;delete section.dataset.iconSaving;if(live()){status.textContent=word("Not saved.","לא נשמר.");update();}});
    });
    load();
    if(restored&&restored.open){
      section.open=true;bound=true;draw();
      if(restored.saved!==undefined&&restored.saved===original)status.textContent=word("Icon saved.","הסמל נשמר.");
    }
  }
  function staticIcon(p,md,fixed,index,override){
    var local=index===-1?null:override===undefined?cleanIcon(md.mkpCatalogIcon):override;
    var global=index===-1&&override!==undefined?override:cleanIcon(p.mkpCatalogIcon);
    if(local)return local==="none"?null:local;
    if(index!==-1&&fixed&&fixed!=="none")return resolveIcon(fixed);
    if(global)return global==="none"?null:global;
    return resolveIcon(p.iconDefault==="none"?null:p.iconDefault);
  }
  function resolveIcon(key) {
    if (key == null) return null;
    var k = String(key).toLowerCase().trim();
    if (!k) return null;
    if(k.indexOf("lucide:")===0&&hasLucide(k.slice(7)))return k;
    return ICON_ALIASES.hasOwnProperty(k) ? ICON_ALIASES[k] : null;
  }

  function iconSvg(key, size, color) {
    if(typeof key==="string"&&key.indexOf("lucide:")===0&&hasLucide(key.slice(7))){
      return '<svg class="mkb-icon" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="'+color+
        '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+LUCIDE[key.slice(7)][0]+'</svg>';
    }
    var ic = ICONS[key];
    if (!ic) return "";
    return '<svg class="mkb-icon" width="' + size + '" height="' + size + '" viewBox="0 0 24 24">' +
      '<path d="' + ic.d + '" fill="' + color + '"' +
      (ic.rot ? ' transform="rotate(' + ic.rot + ' 12 12)"' : "") + "/></svg>";
  }

  // ---------- Sparkline ----------
  function sparkSvg(series, type, h, color, lw) {
    var vals=series.filter(Number.isFinite);
    if (!vals.length) return "";
    var W=100,H=40,pad=3,n=series.length;
    var min=Math.min.apply(null,vals),max=Math.max.apply(null,vals);
    if(type==="bars"){min=Math.min(min,0);max=Math.max(max,0);}
    if(min===max){min-=1;max+=1;}
    function y(v){return H-pad-(v-min)/(max-min)*(H-2*pad);}
    var svg='<svg class="mkb-spark" aria-hidden="true" viewBox="0 0 100 40" preserveAspectRatio="none" style="height:'+h+'px">';
    if(type==="bars"){
      var slot=W/n,bw=slot*.7,y0=y(0);
      series.forEach(function(v,i){if(!Number.isFinite(v))return;
        var yv=y(v);
        svg+='<rect x="'+(i*slot+(slot-bw)/2).toFixed(2)+'" y="'+Math.min(y0,yv).toFixed(2)+'" width="'+bw.toFixed(2)+'" height="'+Math.max(Math.abs(y0-yv),.5).toFixed(2)+'" fill="'+color+'"/>';
      });
    }else{
      var run=[];
      function flush(){
        if(!run.length)return;
        if(run.length===1) svg+='<circle cx="'+run[0][0]+'" cy="'+run[0][1]+'" r="1.4" fill="'+color+'"/>';
        else{
          var pts=run.map(function(p){return p.join(",");}).join(" ");
          if(type==="area")svg+='<polygon points="'+run[0][0]+',40 '+pts+' '+run[run.length-1][0]+',40" fill="'+color+'" fill-opacity=".18"/>';
          svg+='<polyline points="'+pts+'" fill="none" stroke="'+color+'" stroke-width="'+lw+'" stroke-linecap="round" vector-effect="non-scaling-stroke"/>';
        }
        run=[];
      }
      series.forEach(function(v,i){if(Number.isFinite(v))run.push([(n===1?50:i*W/(n-1)).toFixed(2),y(v).toFixed(2)]);else flush();});
      flush();
    }
    return svg+"</svg>";
  }

  // ---------- Helpers ----------
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function colorOf(prop, fallback) {
    return safeColor(prop && typeof prop === "object" ? prop.color : prop) || fallback;
  }

  function getAttr(cell, idx) {
    var a = cell && cell.qAttrExps && cell.qAttrExps.qValues;
    return a && a[idx] ? a[idx] : null;
  }

  // Converts a Qlik color expression result to a CSS color (or null)
  function attrColor(a) {
    if (!a) return null;
    var t = (a.qText == null ? "" : String(a.qText)).trim();
    var safe = safeColor(t);
    if (safe) return safe;
    if (typeof a.qNum === "number" && isFinite(a.qNum)) {
      var n = a.qNum;
      return "rgb(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + ")";
    }

    return null;
  }

  function usableText(a){
    if(!a||a.qIsNull||a.qIsEmpty)return "";
    var t=attrText(a).trim();if(!t&&Number.isFinite(cellNumber(a)))t=String(a.qNum);
    return !t||/^(?:nan|null|undefined|[-–—])$/i.test(t)?"":t.slice(0,1200);
  }
  function expressionFalse(a) {
    if(!a||a.qIsNull||a.qIsEmpty)return false;
    if(typeof a.qNum==="number"&&isFinite(a.qNum))return a.qNum===0;
    return /^(?:0|false)$/i.test(usableText(a));
  }
  function relPercent(actual,base,heb) {
    if(!actual||!base||actual.qIsNull||base.qIsNull||actual.qIsEmpty||base.qIsEmpty||
       typeof actual.qNum!=="number"||typeof base.qNum!=="number"||
       !isFinite(actual.qNum)||!isFinite(base.qNum)||base.qNum<=0)return "";
    var r=(actual.qNum-base.qNum)/base.qNum;
    if(!isFinite(r))return "";
    try{return new Intl.NumberFormat(heb?"he-IL":"en",{style:"percent",maximumFractionDigits:1,signDisplay:"exceptZero"}).format(r);}
    catch(e){return (Math.round(r*1000)/10)+"%";}
  }
  function tooltipData(def,cell,attrs,heb){
    function pair(label,entry){var val=usableText(entry);return val?{label:label,value:val}:null;}
    var sep=heb?"השוואה":"Comparison", benchmark=getAttr(attrs,7);
    var heading=def.mkpBenchLabel||sep;
    var relative=def.mkpRelativeDelta===true&&usableText(benchmark)?relPercent(cell,benchmark,heb):"";
    return {
      hide:expressionFalse(getAttr(attrs,6)),
      note:usableText(getAttr(attrs,5)),
      details:[
        pair(heading,benchmark),
        relative?{label:heb?"פער יחסי":"Relative difference",value:relative}:null,
        pair(def.mkpDetailLabel1||(heb?"פרט 1":"Detail 1"),getAttr(attrs,8)),
        pair(def.mkpDetailLabel2||(heb?"פרט 2":"Detail 2"),getAttr(attrs,9))
      ].filter(Boolean)
    };
  }
  function px33(raw,base){return studioValid("mkpName33",raw)&&raw!==""?Number(raw):base;}
  function visual33(v,size){
    if(!v||!size)return v;
    return Object.assign({},v,{title:Object.assign({},v.title,{size:size})});
  }
  function cellNumber(cell){
    return cell&&!cell.qIsNull&&!cell.qIsEmpty&&typeof cell.qNum==="number"&&Number.isFinite(cell.qNum)?cell.qNum:NaN;
  }
  // Refuse both interpretations until the author supplies unambiguous notation.
  function ambiguous29(raw){
    return typeof raw==="string"&&/^[-+]?[1-9][0-9]{0,2}[.,][0-9]{3}$/.test(raw.trim());
  }
  function goalHint29(heb){
    return heb?"מספר לא חד־משמעי. כתבו 4000 לאלפים או 4.0000 לעשרוני.":"Ambiguous number. Use 4000 for thousands or 4.0000 for a decimal.";
  }
  function fixedGoal(raw){
    if(ambiguous29(raw))return NaN;
    var x=typeof raw==="number"?raw:typeof raw==="string"&&/^[-+]?(?:[0-9]+(?:[.,][0-9]+)?|[.,][0-9]+)$/.test(raw.trim())?
      Number(raw.trim().replace(",",".")):NaN;
    return Number.isFinite(x)?x:NaN;
  }
  var formats29=new Map();
  function goalFormat(x,heb,format,delta){
    if(!Number.isFinite(x))return "—";
    try{
      var k=[!!heb,format==="percent",Math.abs(x)>=1e12,!!delta].join("/");
      if(!formats29.has(k))formats29.set(k,new Intl.NumberFormat(heb?"he-IL":"en",{style:format==="percent"?"percent":"decimal",
        maximumFractionDigits:6,notation:Math.abs(x)>=1e12?"scientific":"standard",signDisplay:delta?"exceptZero":"auto"}));return formats29.get(k).format(x);
    }catch(e){return String(x);}
  }
  function goalBar(actual,target){
    if(!Number.isFinite(actual)||!Number.isFinite(target))return null;
    var scale=Math.max(Math.abs(actual),Math.abs(target),Number.MIN_VALUE),a=actual/scale,t=target/scale,
      min=Math.min(0,a,t),max=Math.max(0,a,t),span=max-min;
    if(!span)return {left:50,width:0,marker:50,zero:50};
    function pos(v){return Math.max(0,Math.min(100,100*(v-min)/span));}
    var origin=pos(0), end=pos(a);
    return {left:Math.min(origin,end),width:Math.abs(end-origin),marker:pos(t),zero:origin};
  }
  function goalData(def,cell,attrs,props,heb,entry){
    var mode=GOAL_STYLES.indexOf(def.mkpGoalMode)>=0?def.mkpGoalMode:
      GOAL_STYLES.indexOf(props.mkpGoalMode)>=0?props.mkpGoalMode:"off";
    var attr=getAttr(attrs,10), benchmark=getAttr(attrs,7), compare=(def.mkpCompareMode==="on"||def.mkpCompareMode==="beside")||
      (def.mkpCompareMode!=="off" && props.mkpInlineComparison===true);
    var refLabel=def.mkpBenchLabel||(["beside","on"].includes(def.mkpCompareMode)?(heb?"ערך שני":"Second value"):(heb?"השוואה":"Comparison"));
    var ref=compare?usableText(benchmark):"";
    if(entry&&compare&&!ref&&(studioAttr(entry,7).trim()||attrLink33(entry,7)))ref="—";
    if(entry&&props.dimMode!=="trend"&&def.mkpGoalSource!=="fixed"&&!studioAttr(entry,10).trim()&&!attrLink33(entry,10)&&!Number.isFinite(cellNumber(attr)))mode="off";
    var refDelta=ref&&def.mkpRelativeDelta===true?relPercent(cell,benchmark,heb):"";
    var beside=def.mkpCompareMode==="beside";
    if(mode==="off")return {mode:mode,ref:ref,refLabel:refLabel,refDelta:refDelta,beside:beside,below332:def.mkpCompareMode==="on"};
    var fixed=def.mkpGoalSource==="fixed", target=fixed?fixedGoal(def.mkpFixedGoal):cellNumber(attr),
      actual=cellNumber(cell), legacy=def.mkpFixedFormat==="percent",progress=def.mkpFixedFormat==="progress"||(legacy&&Math.abs(target)>1),
      style=def.mkpFixedFormat==="rate"||(legacy&&!progress)?"percent":"plain";
    var targetLabel=def.mkpGoalLabel||(heb?"יעד":"Target");
    var shown=finiteTarget()&&(!fixed&&style==="plain"&&!progress&&usableText(attr)||goalFormat(target,heb,style,false));
    var common={mode:mode,ref:ref,refLabel:refLabel,refDelta:refDelta,target:shown,targetLabel:targetLabel,beside:beside,below332:def.mkpCompareMode==="on"};
    function finiteTarget(){return Number.isFinite(target);}
    if(!finiteTarget()||!Number.isFinite(actual)){
      common.state="unknown";
      common.badge=fixed&&ambiguous29(def.mkpFixedGoal)?(heb?"יש לתקן את פורמט היעד":"Check target format"):finiteTarget()?(heb?"ערך לא זמין":"Value unavailable"):(heb?"יעד לא זמין":"Target unavailable");
      return common;
    }
    var lower=def.mkpGoalDirection==="lower";
    var equal29=actual===target||Math.abs(actual-target)<=4*Number.EPSILON*Math.max(Math.abs(actual),Math.abs(target));
    var isMet=equal29||(lower?actual<=target:actual>=target);
    var tolerance=safeNum(def.mkpNearPct,0,100,0)/100, distance=Math.abs(actual-target);
    var normal=Math.max(Math.abs(actual),Math.abs(target),Number.MIN_VALUE);
    var close=!isMet&&target!==0&&tolerance>0&&Math.abs(actual/normal-target/normal)<=(Math.abs(target)/normal)*tolerance+1e-12;
    common.state=isMet?"met":close?"near":"miss";
    common.badge=isMet?(heb?"היעד הושג":"Target met"):close?(heb?"קרוב ליעד":"Near target"):(heb?"טרם הושג":"Target not met");
    var difference=equal29?0:actual-target;
    common.delta=Number.isFinite(difference)?(style==="percent"?
      goalFormat(difference*100,heb,"plain",true)+(heb?" נקודות אחוז":" percentage points"):
      goalFormat(difference,heb,style,true)):"";
    if(difference!==0&&Math.abs(difference)*(style==="percent"?100:1)<0.0000005)
      common.delta=(difference>0?"+":"−")+"<0.000001"+(style==="percent"?(heb?" נקודות אחוז":" percentage points"):"");
    if(mode==="ring")common.ring=ringInfo(actual,target,heb);
    if(progress&&!common.ring){
      var ratio=ringInfo(actual,target,heb);
      common.progress=ratio?ratio.text:"—";
    }
    common.bar=goalBar(actual,target);
    return common;
  }
  function goalHtml(goal,heb){
    var g=goal||{mode:"off"}, html="";
    if(g.mode!=="off"&&g.badge){
      var state=/^(met|near|miss|unknown)$/.test(g.state)?g.state:"unknown";
      html+='<div class="mkb-goal mkb-goal-'+state+'"><span class="mkb-goal-badge">'+esc(g.badge)+'</span>';
      if(g.mode==="ring")html+=ringHtml(g,heb);
      if(g.progress)html+='<bdi class="mkp-goal-percent" dir="ltr">'+esc(g.progress)+'</bdi>';
      if(g.target&&g.mode!=="badge")html+='<span class="mkb-goal-number">'+esc(g.targetLabel)+': <bdi>'+esc(g.target)+'</bdi></span>';
      if(g.delta&&g.mode==="full")html+='<span class="mkb-goal-number mkb-goal-delta">'+(heb?"ערך פחות יעד":"Value minus target")+': <bdi>'+esc(g.delta)+'</bdi></span>';
      if(g.bar&&(g.mode==="bullet"||g.mode==="full"||g.mode==="ring"&&!g.ring)){
        html+='<span class="mkb-goal-track" aria-hidden="true" dir="ltr"><span class="mkb-goal-fill" style="left:'+g.bar.left.toFixed(2)+'%;width:'+g.bar.width.toFixed(2)+'%"></span>'+
          '<span class="mkb-goal-zero" style="left:'+g.bar.zero.toFixed(2)+'%"></span><span class="mkb-goal-marker" style="left:'+g.bar.marker.toFixed(2)+'%"></span></span>';
      }
      html+='</div>';
    }
    return html;
  }
  function below332(g){
    return '<div class="mkb-compare">'+esc(g.refLabel)+': <bdi>'+esc(g.ref)+'</bdi>'+
      (g.refDelta?' <bdi class="mkb-compare-delta">('+esc(g.refDelta)+')</bdi>':'')+'</div>';
  }
  // Place both readings together before the independent status/target block.
  function besideValue(markup,g){
    if(!g||!g.ref)return markup;
    if(!g.beside)return markup+below332(g);
    return '<div class="mkb-number-pair">'+markup+'<span class="mkb-secondary"><bdi>'+esc(g.ref)+
      '</bdi>'+(g.refDelta?' <bdi class="mkb-compare-delta">('+esc(g.refDelta)+')</bdi>':'')+'<small dir="auto">'+esc(g.refLabel)+'</small></span></div>';
  }
  function tooltipRows(tile,heb){
    var rows=[{label:heb?"ערך":"Value",value:tile.value}];
    if(tile.period)rows.push({label:heb?"תקופה":"Period",value:tile.period});
    var g=tile.goal;
    if(g&&g.mode!=="off"){
      if(g.target)rows.push({label:g.targetLabel,value:g.target});
      if(g.badge)rows.push({label:heb?"מצב היעד":"Target status",value:g.badge});
      if(g.ring||g.progress)rows.push({label:heb?"ערך חלקי יעד":"Value / target",value:g.ring?g.ring.text:g.progress});
      if(g.delta&&g.mode==="full")rows.push({label:heb?"ערך פחות יעד":"Value minus target",value:g.delta});
    }
    if(tile.band)rows.push({label:heb?"סטטוס":"Status",value:tile.band.text});
    return rows.concat(tile.meta.details);
  }
  function tooltipId(host){
    var id=tooltipIds.get(host);
    if(!id){id="mkp-info-"+(++tooltipSeq);tooltipIds.set(host,id);}
    return id;
  }
  function mountTooltip(host,$element,all,current,heb){
    if(!host.querySelector)return;
    var popup=host.querySelector(".mkb-info-panel");
    if(!popup)return;
    var title=popup.querySelector(".mkb-info-title"),list=popup.querySelector(".mkb-info-list"),
      note=popup.querySelector(".mkb-info-note"),close=popup.querySelector(".mkb-info-close");
    if(!title||!list||!note||!close)return;
    var trigger=null, popover=typeof popup.showPopover==="function";
    function release(){
      if(trigger)trigger.setAttribute("aria-expanded","false");
      trigger=null;
    }
    function dismiss(restore){
      var from=trigger;
      try{
        if(popover){if(popup.matches(":popover-open"))popup.hidePopover();}
        else if(popup.open)popup.close();
      }catch(e){}
      release();
      if(restore&&from&&from.isConnected)from.focus();
    }
    function open(button,tile){
      if(!current()||!tile||!tile.meta)return;
      if(trigger===button){dismiss(true);return;}
      dismiss(false);
      title.textContent=tile.detailName||tile.label||tile.sub||(heb?"פרטי המדד":"KPI details");
      list.textContent="";
      tooltipRows(tile,heb).forEach(function(row){
        var term=document.createElement("dt"), val=document.createElement("dd");
        term.textContent=String(row.label||"").slice(0,220);
        val.textContent=String(row.value==null?"":row.value).slice(0,1200);
        val.dir="auto";list.append(term,val);
      });
      note.textContent=[tile.tooltip,tile.meta.note].filter(Boolean).join("\n");
      note.hidden=!note.textContent;
      var trend=popup.querySelector(".mkp-trend");
      if(trend){var graph=tile.tipTrend?detailTrend(tile.series,heb):"";trend.innerHTML=graph;trend.hidden=!graph;}
      try{
        if(popover){
          popup.showPopover();
          var r=button.getBoundingClientRect(), b=popup.getBoundingClientRect();
          var v=document.documentElement, left=heb?r.right-b.width:r.left;
          popup.style.left=Math.max(8,Math.min(left,v.clientWidth-b.width-8))+"px";
          popup.style.top=Math.max(8,Math.min(r.bottom+7+b.height>v.clientHeight?r.top-b.height-7:r.bottom+7,v.clientHeight-b.height-8))+"px";
        }else{
          popup.removeAttribute("popover");
          if(typeof popup.showModal!=="function")return;
          popup.showModal();
        }
      }catch(e){dismiss(false);return;}
      trigger=button;
      button.setAttribute("aria-expanded","true");
      close.focus({preventScroll:true});
    }
    popup.addEventListener("toggle",function(e){if(e.newState==="closed" && !popup.matches(":popover-open"))release();});
    popup.addEventListener("close",release);
    popup.addEventListener("keydown",function(event){if(event.key==="Escape"){event.preventDefault();event.stopPropagation();dismiss(true);}});
    popup.addEventListener("click",function(event){event.stopPropagation();if(!popover&&event.target===popup)dismiss(true);});
    close.addEventListener("click",function(event){event.stopPropagation();dismiss(true);});
    var scroller=host.querySelector(".mkb-root");
    if(scroller&&scroller.addEventListener)scroller.addEventListener("scroll",function(e){
      if(trigger&&popover&&!popup.contains(e.target))dismiss(false);
    },true);
    $element.find(".mkb-info-button").on("click",function(event){
      if(event){event.preventDefault();event.stopPropagation();}
      open(this,all[Number(keyOf(this,"idx"))]);
    });
  }
  function attrText(a) {
    return a && a.qText != null ? String(a.qText) : "";
  }

  function slider(ref, label, min, max, def, extra) {
    var o = { ref: ref, label: label, type: "number", component: "slider", min: min, max: max, step: 1, defaultValue: def };
    if (extra) for (var k in extra) o[k] = extra[k];
    return o;
  }

  function colorPicker(ref, label, def) {
    return { ref: ref, label: label, type: "object", component: "color-picker", dualOutput: true, defaultValue: { index: -1, color: def } };
  }

  var extension = {
    initialProperties: {
      qHyperCubeDef: {
        qDimensions: [],
        qMeasures: [],
        qSuppressZero:false, qContextSetExpression:"",
        qInitialDataFetch: [{ qWidth: 15, qHeight: 500 }]
      }
    },

    definition: {
      type: "items",
      component: "accordion",
      items: {
        dimensions: { uses: "dimensions", min: 0, max: 2 },
        measures: {
          uses: "measures",
          min: 0,
          max: 12,
          items: {
            nativeHelp:{component:"text",label:"KPI Manager · Appearance → QKPI Studio → KPI Manager. Choose native fields for Qlik expression dialogs."},
            nativeFields:{ref:"qDef.mkpNativeFields",type:"boolean",label:"Show individual KPI settings here · הצג הגדרות נוספות",defaultValue:false},
            valueColorExpr: {
              type: "string",
              ref: "qAttributeExpressions.0.qExpression",
              label: "Value color (expression)",
              expression: "optional",
              defaultValue: ""
            },
            iconExpr: {
              type: "string",
              ref: "qAttributeExpressions.1.qExpression",
              label: "Icon (expression: up, down, right, check...)",
              expression: "optional",
              defaultValue: ""
            },
            iconColorExpr: {
              type: "string",
              ref: "qAttributeExpressions.2.qExpression",
              label: "Icon color (expression)",
              expression: "optional",
              defaultValue: ""
            },
            bgColorExpr: {
              type: "string",
              ref: "qAttributeExpressions.3.qExpression",
              label: "Tile background (expression)",
              expression: "optional",
              defaultValue: ""
            },
            iconLibraryHint:{component:"text",label:"Choose fixed icons in Appearance → Icons → Open icon library."},
            mkbTooltip: {ref:"qDef.mkbTooltip",label:"Tooltip text",type:"string",defaultValue:""},
            mkpMeasureCss: {ref:"qDef.mkpMeasureCss",label:"Card CSS declarations (safe subset)",type:"string",defaultValue:""},
            mkpDynamicCss: {ref:"qAttributeExpressions.4.qExpression",label:"Card CSS declarations (expression)",type:"string",expression:"optional",defaultValue:""},
            mkpTipText: {ref:"qAttributeExpressions.5.qExpression",label:"Details: note expression",type:"string",expression:"optional",defaultValue:""},
            mkpVisibility: {ref:"qAttributeExpressions.6.qExpression",label:"Show condition (explicit 0 hides card)",type:"string",expression:"optional",defaultValue:""},
            mkpBenchmark: {ref:"qAttributeExpressions.7.qExpression",label:"Second value · Native fx · ערך שני",type:"string",expression:"optional",defaultValue:""},
            mkpBenchLabel: {ref:"qDef.mkpBenchLabel",label:"Second value label · תווית לערך השני",type:"string",defaultValue:""},
            mkpRelativeDelta: {ref:"qDef.mkpRelativeDelta",label:"Details: relative difference when comparison > 0",type:"boolean",defaultValue:false},
            mkpDetail1: {ref:"qAttributeExpressions.8.qExpression",label:"Details: first extra expression",type:"string",expression:"optional",defaultValue:""},
            mkpDetailLabel1: {ref:"qDef.mkpDetailLabel1",label:"Details: first extra label",type:"string",defaultValue:""},
            mkpDetail2: {ref:"qAttributeExpressions.9.qExpression",label:"Details: second extra expression",type:"string",expression:"optional",defaultValue:""},
            mkpDetailLabel2: {ref:"qDef.mkpDetailLabel2",label:"Details: second extra label",type:"string",defaultValue:""},
            mkpGoalMode: {ref:"qDef.mkpGoalMode",label:"Target display",type:"string",component:"dropdown",defaultValue:"inherit",
              options:[{value:"inherit",label:"Use object default"},{value:"off",label:"Off"},{value:"badge",label:"Status only"},
                {value:"bullet",label:"Status and bar"},{value:"full",label:"Status, bar and difference"},{value:"ring",label:"Circular gauge"}]},
            mkpGoalSource: {ref:"qDef.mkpGoalSource",label:"Target source",type:"string",component:"dropdown",defaultValue:"expression",
              options:[{value:"expression",label:"Qlik expression"},{value:"fixed",label:"Fixed number"}]},
            mkpGoalExpr: {ref:"qAttributeExpressions.10.qExpression",label:"Target expression (numeric)",type:"string",expression:"optional",defaultValue:""},
            mkpGroup31:{ref:"qDef.mkpGroup31",label:"Group name · שם קבוצה",type:"string",defaultValue:""},
            mkpFixedGoal: {ref:"qDef.mkpFixedGoal",label:"Fixed target (number; 0.8 for 80%)",type:"string",defaultValue:""},
            mkpGoalLabel: {ref:"qDef.mkpGoalLabel",label:"Target label",type:"string",defaultValue:""},
            mkpGoalDirection: {ref:"qDef.mkpGoalDirection",label:"Target direction",type:"string",component:"dropdown",defaultValue:"higher",
              options:[{value:"higher",label:"Higher is better"},{value:"lower",label:"Lower is better"}]},
            mkpNearPct: slider("qDef.mkpNearPct","Near-target tolerance (% of target magnitude)",0,100,0),
            mkpFixedFormat: {ref:"qDef.mkpFixedFormat",label:"Target difference / fixed value format",type:"string",component:"dropdown",defaultValue:"plain",
              options:[{value:"plain",label:"Decimal"},{value:"progress",label:"Value / target · 3000 / 4000 = 75%"},{value:"rate",label:"Rate · 0.8 = 80%"},{value:"percent",label:"Legacy percentage · automatic"}]},
            mkpCompareMode: {ref:"qDef.mkpCompareMode",label:"Second value position · מיקום הערך השני",type:"string",component:"dropdown",defaultValue:"inherit",
              options:[{value:"inherit",label:"Use object default"},{value:"on",label:"Below main value"},{value:"off",label:"Hide"},{value:"beside",label:"Next to main value"}]},
            mkpDetailsSheet: {ref:"qDef.mkpDetailsSheet",label:"Open detail sheet (sheet ID in this app)",type:"string",defaultValue:""},
            mkbSparkline: {
              ref: "qDef.mkbSparkline",
              label: "Show sparkline (trend mode)",
              type: "boolean",
              defaultValue: true
            }
          }
        },
        sorting: { uses: "sorting" },
        handling33:{type:"items",label:"Data handling · טיפול בנתונים",items:{
          zeros:{ref:"qHyperCubeDef.qSuppressZero",label:"Include zero values · הצגת ערכי אפס",type:"boolean",component:"switch",defaultValue:false,
            options:[{value:false,label:"Include · הצג"},{value:true,label:"Exclude · הסתר"}]},
          hint:{component:"text",label:"Exclude removes zero rows in Qlik and hides individual zero cards. Trend points can change. Null is separate."},
          context:{component:"button",label:"Filters · סינון באובייקט",action:function(d){return openFromSettings(d,"filters33");}},
          contextHelp:{component:"text",label:"KPI Manager → Filters. Applies to the whole object without selecting values on the sheet."}
        }},
        settings: {
          uses: "settings",
          items: {
            managerGroup: {
              type:"items",label:"QKPI Studio",
              items:{openManager:{component:"button",label:"KPI Manager · ניהול מדדים",action:function(data){
                return openFromSettings(data,"manager");
              }}}
            },
            layoutGroup: {
              type: "items",
              label: "Object layout · פריסת האובייקט",
              items: {
                layoutMode: {
                  ref: "props.layoutMode",
                  label: "Arrangement",
                  type: "string",
                  component: "dropdown",
                  options: [
                    { value: "perMeasure", label: "One line per measure" },
                    { value: "single", label: "All tiles on one line" },
                    { value: "grid", label: "Responsive grid" },
                    { value:"grouped", label:"Grouped cards · כרטיסים משולבים" }
                  ],
                  defaultValue: "perMeasure"
                },
                groupIntro29:{component:"text",show:useGroups29,label:"KPI Manager → Target → Group name. Two dimensions group by category automatically. · יעד ← שם קבוצה. בשני ממדים הפילוח אוטומטי."},
                groupScale29:{type:"string",component:"dropdown",ref:"props.mkpScale29",label:"Bars · פסי השוואה",defaultValue:"common",show:useGroups29,
                  options:[{value:"common",label:"Shared maximum · מקסימום משותף"},{value:"series",label:"Maximum per measure · מקסימום לכל מדד"},{value:"goal",label:"Individual targets · יעד לכל מדד"},{value:"off",label:"No bars · ללא פסים"}]},
                groupHelp29:{component:"text",show:function(d){return useGroups29(d)&&d.props&&d.props.mkpScale29==="goal";},label:"KPI Manager → Target → enable a target for each measure · הגדירו יעד חיובי לכל מדד בערכים ויעד"},
                groupShowScale29:{ref:"props.mkpShowScale29",type:"boolean",label:"Label maximum · הצג מקסימום",defaultValue:false,show:useGroups29},
                groupStack29:{ref:"props.mkpStack29",type:"boolean",label:"Vertical · תצוגה אנכית",defaultValue:false,show:useGroups29},
                groupHeading29:{ref:"props.mkpHeading29",type:"string",label:"Heading without dimension · כותרת ללא ממד",defaultValue:"",show:function(d){return useGroups29(d)&&!(d.qHyperCubeDef&&d.qHyperCubeDef.qDimensions&&d.qHyperCubeDef.qDimensions.length);}},
                groupWidth29:slider("props.mkpWidth29","Preferred width · רוחב כרטיס",160,800,258,{show:useGroups29}),
                groupRadius29:slider("props.mkpRadius29","Corners · פינות",0,40,12,{show:useGroups29}),
                groupTitle29:slider("props.mkpTitleSize29","Heading size · גודל כותרת",10,48,16,{show:useGroups29}),
                groupColors29:{type:"items",show:useGroups29,label:"Bar colors · צבעי פסים",items:{
                  first:colorPicker("props.mkpInk290","1","#3289ce"),second:colorPicker("props.mkpInk291","2","#16946e"),
                  third:colorPicker("props.mkpInk292","3","#8759b9"),fourth:colorPicker("props.mkpInk293","4","#d27a23")
                }},
                dimMode: {
                  ref: "props.dimMode",
                  label: "Dimension usage",show:function(d){return !useGroups29(d);},
                  type: "string",
                  component: "dropdown",
                  options: [
                    { value: "tiles", label: "One tile per dimension value" },
                    { value: "trend", label: "Trend axis for sparklines (one tile per measure)" }
                  ],
                  defaultValue: "tiles"
                },
                measureCaption: {
                  ref:"props.mkpDimensionCaption", label:"Measure name with dimension · שם המדד עם ממד", type:"string", component:"dropdown", defaultValue:"legacy",
                  options:[{value:"legacy",label:"Keep current layout"},{value:"above",label:"Above each value"},{value:"below",label:"Below each value"}],
                  show:function(d){return !!(d.qHyperCubeDef&&d.qHyperCubeDef.qDimensions&&d.qHyperCubeDef.qDimensions.length)&&!useGroups29(d)&&(!d.props||d.props.dimMode!=="trend");}
                },
                showRowTitle: {
                  ref: "props.showRowTitle",
                  label: "Show measure name above each line",
                  type: "boolean",
                  defaultValue: true,
                  show: function (d) { return !!(d.qHyperCubeDef&&d.qHyperCubeDef.qDimensions&&d.qHyperCubeDef.qDimensions.length)&&(!d.props || d.props.layoutMode !== "single"); }
                },
                wrapTiles: {
                  ref: "props.wrapTiles",
                  label: "Wrap tiles when line is too wide",
                  type: "boolean",
                  defaultValue: false
                },
                align: {
                  ref: "props.align",
                  label: "Horizontal alignment",
                  type: "string",
                  component: "dropdown",
                  options: [
                    { value: "flex-start", label: "Left" },
                    { value: "center", label: "Center" },
                    { value: "flex-end", label: "Right" }
                  ],
                  defaultValue: "flex-start"
                },
                gap: slider("props.gap", "Gap between tiles (px)", 0, 60, 8),
                lineGap: slider("props.lineGap", "Gap between lines (px)", 0, 60, 8),
                gridMin: slider("props.mkpGridMin","Grid card minimum (px)",90,380,150),
                smartDensity:{ref:"props.mkpSmartDensity",label:"Smart responsive card density",type:"boolean",defaultValue:true},
                language: {ref:"props.language",label:"Extension labels",type:"string",component:"dropdown",
                  options:[{value:"en",label:"English"},{value:"he",label:"Hebrew"}],defaultValue:"en"},
                direction: {ref:"props.direction",label:"Direction",type:"string",component:"dropdown",
                  options:[{value:"ltr",label:"Left to right"},{value:"rtl",label:"Right to left"},{value:"auto",label:"Automatic"}],defaultValue:"ltr"},
                tileLimit: slider("props.tileLimit","Max dimension rows (tiles)",50,1000,600)
              }
            },
            sizeGroup: {
              type: "items",
              label: "Tile Size",
              items: {
                widthMode: {
                  ref: "props.widthMode",
                  label: "Tile width",
                  type: "string",
                  component: "dropdown",
                  options: [
                    { value: "fill", label: "Auto (fill the line)" },
                    { value: "fixed", label: "Fixed (px)" }
                  ],
                  defaultValue: "fill"
                },
                width: slider("props.width", "Width (px)", 60, 800, 180, {
                  show: function (d) { return d.props && d.props.widthMode === "fixed"; }
                }),
                minWidth: slider("props.minWidth", "Minimum width (px)", 40, 400, 90, {
                  show: function (d) { return !d.props || d.props.widthMode !== "fixed"; }
                }),
                heightMode: {
                  ref: "props.heightMode",
                  label: "Tile height",
                  type: "string",
                  component: "dropdown",
                  options: [
                    { value: "fill", label: "Auto (fill the object)" },
                    { value: "fixed", label: "Fixed (px)" }
                  ],
                  defaultValue: "fill"
                },
                height: slider("props.height", "Height (px)", 30, 600, 100, {
                  show: function (d) { return d.props && d.props.heightMode === "fixed"; }
                }),
                radius: slider("props.radius", "Corner radius (px)", 0, 40, 6)
              }
            },
            textGroup: {
              type: "items",
              label: "Object defaults · ברירות מחדל",
              
              items: {
                preset: {ref:"props.mkpPreset",label:"Theme preset",type:"string",component:"dropdown",defaultValue:"classic",
                  options:[{value:"classic",label:"Classic (existing settings)"},{value:"ministry",label:"Ministry"},
                  {value:"executive",label:"Executive"},{value:"minimal",label:"Minimal"}]},
                globalCss: {ref:"props.mkpCss",label:"CSS Studio: all cards (declarations only)",type:"string",defaultValue:""},
                tooltipMode:{ref:"props.mkpTooltipMode",label:"Tooltip",type:"string",component:"dropdown",defaultValue:"basic",
                  options:[{value:"basic",label:"Label and value"},{value:"enriched",label:"Label, value, period and note"},{value:"panel",label:"Advanced: details panel (ⓘ)"},{value:"off",label:"Off"}]},
                showLabel: { ref: "props.showLabel", label: "Show name", type: "boolean", defaultValue: true },
                labelOnTop: { ref: "props.labelOnTop", label: "Name above value", type: "boolean", defaultValue: true },
                showMeasureSub: {
                  ref: "props.showMeasureSub",
                  label: "Show measure name as subtitle (one line + dimension tiles + several measures)",
                  type: "boolean",
                  defaultValue: true
                },
                labelSize: slider("props.labelSize", "Default label size (px) · גודל תוויות ברירת מחדל", 8, 60, 14),
                valueSize: slider("props.valueSize", "Value size (px)", 10, 120, 32),
                bgColor: colorPicker("props.bgColor", "Tile background", "#fafcff"),
                labelColor: colorPicker("props.labelColor", "Name color", "#6b7280"),
                valueColor: colorPicker("props.valueColor", "Value color", "#144486"),
                condLabel: {
                  ref: "props.condLabel",
                  label: "Apply value color expression to the name too",
                  type: "boolean",
                  defaultValue: false
                },
                showBorder: { ref: "props.showBorder", label: "Show border", type: "boolean", defaultValue: true },
                borderColor: colorPicker("props.borderColor", "Border color", "#d1d5db")
              }
            },
            iconGroup: {
              type: "items",
              label: "Icons",
              items: {
                iconLibrary: {component:"button",label:"Open icon library · פתיחת ספריית סמלים",
                  action:function(data){return openFromSettings(data,"icons");}},
                iconPos: {
                  ref: "props.iconPos",
                  label: "Icon position",
                  type: "string",
                  component: "dropdown",
                  options: [
                    { value: "left", label: "Left of value" },
                    { value: "right", label: "Right of value" }
                  ],
                  defaultValue: "left"
                },
                iconSize: slider("props.iconSize", "Icon size (px)", 8, 120, 24)
              }
            },
            interactionGroup:{type:"items",label:"Interactions · פעולות וניווט",items:{
              intro:{component:"text",label:"Optional · Leave these settings unchanged for a simple KPI. אין חובה למלא את השדות."},
              axis:{type:"boolean",ref:"props.mkpAxisSwitcher",label:"Let readers change dimension · החלפת ממד",defaultValue:false},
              axisHelp:{component:"text",label:"Session only. Requires one dimension and a saved alternative. לדוגמה, מעבר בין מחוז לעיר. שמרו חלופה בכלים נוספים."},
              chooseSheet:{component:"button",label:"Choose sheet by name · בחירת גיליון לפי שם",action:function(data){return openFromSettings(data,"links");}},
              navHelp:{component:"text",label:"One button above all cards. Choose a sheet above or paste its ID below. ללא גיליון לא יוצג כפתור."},
              sheet:{type:"string",ref:"props.mkpDetailsSheet",label:"Sheet ID · מזהה גיליון",defaultValue:""},
              idHelp:{component:"text",label:"…/sheet/AbC123/state/analysis → AbC123"},
              sheetLabel:{type:"string",ref:"props.mkpDetailsSheetLabel",label:"Button text (optional) · טקסט לכפתור",defaultValue:""},
              captionHelp:{component:"text",label:"Example · View orders. ברירת המחדל היא גיליון פירוט."}
            }},
            goalsGroup: {type:"items",label:"Targets & Comparisons",items:{
              goalMode:{ref:"props.mkpGoalMode",label:"Default target display",type:"string",component:"dropdown",defaultValue:"off",
                options:[{value:"off",label:"Off"},{value:"badge",label:"Status only"},{value:"bullet",label:"Status and bar"},{value:"full",label:"Status, bar and difference"},{value:"ring",label:"Circular gauge"}]},
              inlineComparison:{ref:"props.mkpInlineComparison",label:"Show comparison on cards by default",type:"boolean",defaultValue:false}
            }},
            sparkGroup: {
              type: "items",
              label: "Sparkline",
              items: {
                hint: {
                  component: "text",
                  label: "Sparklines need a dimension (e.g. Month) and 'Dimension usage' = 'Trend axis' in KPI Layout."
                },
                kpiSource: {
                  ref: "props.kpiSource",
                  label: "KPI value taken from",
                  type: "string",
                  component: "dropdown",
                  options: [
                    { value: "total", label: "Grand total" },
                    { value: "last", label: "Last data point" },
                    { value: "first", label: "First data point (Qlik sort)" },
                    { value: "latest", label: "Latest numeric date (complete axis only)" }
                  ],
                  defaultValue: "total"
                },
                sparkType: {
                  ref: "props.sparkType",
                  label: "Chart type",
                  type: "string",
                  component: "dropdown",
                  options: [
                    { value: "line", label: "Line" },
                    { value: "area", label: "Area" },
                    { value: "bars", label: "Bars" }
                  ],
                  defaultValue: "line"
                },
                sparkHeight: slider("props.sparkHeight", "Sparkline height (px)", 10, 200, 36),
                sparkWidth: slider("props.sparkWidth", "Line width (px)", 1, 8, 2),
                sparkColor: colorPicker("props.sparkColor", "Sparkline color", "#144486")
              }
            }
          }
        }
      }
    },

    support: { snapshot: true, export: true, exportData: true },

    beforeDestroy:function(){
      var host=instance29.get(this);
      if(!host)return;
      observer30(host,false);fast30.delete(host);
      var frame=editorFrames.get(host);
      if(frame){forgetEditor(frame.objectId,host);if(frame.timer)clearTimeout(frame.timer);
        frame.pending=null;frame.latest=null;
        if(frame.dialog&&frame.dialog.open&&frame.dialog.close)frame.dialog.close();
      }
      editorFrames.delete(host);editorOpeners.delete(host);propertyLoads.delete(host);recentProperties.delete(host);
      renders.set(host,(renders.get(host)||0)+1);arrivals.set(host,(arrivals.get(host)||0)+1);
      instance29.delete(this);
    },
    paint: function ($element, layout, force, sequence) {
      var self=this, api=self.backendApi, host=$element[0]||$element;
      instance29.set(self,host);
      if(force!==forcedEditorPaint){
        sequence=(arrivals.get(host)||0)+1;
        arrivals.set(host,sequence);
      }else if(arrivals.get(host)!==sequence)return Promise.resolve(true);
      if(deferEditor(host,self,$element,layout,force,sequence))return Promise.resolve(true);
      var previousFrame=editorFrames.get(host);
      if(previousFrame&&previousFrame.objectId!==objectKey(layout)){
        forgetEditor(previousFrame.objectId,host);
        editorFrames.delete(host);
        previousFrame=null;
      }
      if(previousFrame){
        if(previousFrame.timer)clearTimeout(previousFrame.timer);
        previousFrame.timer=null;previousFrame.pending=null;previousFrame.refresh=false;
        previousFrame.latest=layout;
      }
      var revision=(renders.get(host)||0)+1;
      renders.set(host,revision);
      function current(){return renders.get(host)===revision;}
      var hc=layout.qHyperCube, p=layout.props||{};
      if(hc&&hc.qDimensionInfo==null&&Array.isArray(hc.qMeasureInfo)&&hc.qSize&&hc.qSize.qcx===hc.qMeasureInfo.length){
        hc=Object.assign({},hc,{qDimensionInfo:[]});layout=Object.assign({},layout,{qHyperCube:hc});
      }
      if(!hc || !Array.isArray(hc.qDimensionInfo) || !Array.isArray(hc.qMeasureInfo)){
        editorFrames.delete(host);forgetEditor(objectKey(layout),host);
        var reason=hc&&typeof hc.qCalcCondMsg==="string"&&hc.qCalcCondMsg;
        fast30.delete(host);observer30(host,false);
        $element.html('<div class="mkb-root"><div class="mkb-status" role="status">'+esc(reason||(p.language==="he"?"אין נתונים":"No data"))+'</div></div>');
        return Promise.resolve(true);
      }
      var trend=hc.qDimensionInfo.length===1&&p.layoutMode!=="grouped"&&p.dimMode==="trend";
      var cap=!hc.qDimensionInfo.length ? 1 : trend ? 2000 : Math.min(safeNum(p.tileLimit,50,1000,600), Math.floor(1200/Math.max(1,hc.qMeasureInfo.length)));
      var propsPromise=readProperties(host,api,layout,mode(self)==="analysis");
      return Promise.all([propsPromise,readRows(api,hc,Math.floor(cap),trend && p.kpiSource==="last",current)]).then(function(parts){
        if(!current())return true;
        if(arrivals.get(host)!==sequence){
          // A newer layout arrived while the post-save read was running.
          // Give that layout the refresh request without reviving an older one.
          if(force===forcedEditorPaint&&previousFrame&&previousFrame.pending&&editorFrames.get(host)===previousFrame)
            refreshEditorAfterSave(host);
          return true;
        }
        if(deferEditor(host,self,$element,layout,force,sequence))return true;
        var props=parts[0], mDefs;
        try{mDefs=props.qHyperCubeDef.qMeasures.map(function(m){return m&&m.qDef||{};});}catch(e){mDefs=null;}
        return checkSingle335(self,layout,props,parts[1],current).then(function(data){
          if(!current()||arrivals.get(host)!==sequence)return true;
          return doPaint(self,$element,layout,mDefs,data,props,current);
        });
      });
    }
  };

  function doPaint(self, $element, layout, mDefs, data, objectProps, current) {
      var p=layout.props||{},hc=layout.qHyperCube,dimCount=hc.qDimensionInfo.length,measures=hc.qMeasureInfo,
          rows=data.rows;

    if (!document.getElementById(STYLE_ID)) {
        var st = document.createElement("style");
        st.id = STYLE_ID;
        st.appendChild(document.createTextNode(CSS+"\n.mkb-modal .mkb-work .v332-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n.mkb-modal .mkb-work [data-second332]{color:#005e56;background:#effaf6;border-color:#b0d7cf;min-height:32px;font-weight:650}\n.mkb-modal .mkb-work [data-second332]:hover{background:#ddf1ed}\n.mkb-modal .mkb-work .v332-entry{padding:12px;border:1px solid #cfdee4;border-radius:8px;margin-bottom:16px}\n.mkb-modal .mkb-work .v332-entry .line32{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}\n.mkb-modal .v332-entry bdi{min-width:0;overflow-wrap:anywhere}\n.mkb-modal .mkb-work .m30-nav div{grid-template-columns:repeat(5,minmax(0,1fr))}\n.mkb-modal .mkb-work .m30-nav div button{white-space:normal;padding:6px 2px;line-height:1.25;min-width:0}\n.mkb-root .mkb-work .mkb-compare,.mkb-root .mkb-work .mkb-secondary{cursor:pointer}\n.mkb-smart.mkb-tiny>.mkb-group .mkb-tile:has(.mkb-compare){padding-block:2px}\n.mkb-smart.mkb-tiny>.mkb-group .mkb-compare{font-size:11px;line-height:1.15;margin-top:1px}\n.mkb-smart.mkb-tiny>.mkb-group .mkb-tile:has(.mkb-compare) .mkb-valrow{--mkp-dense-max:22px}\n.mkb-smart.mkb-tiny>.mkb-group .mkb-tile:has(.mkb-compare) .mkb-goal{margin-top:1px;line-height:1.12}\n.mkb-smart.mkb-tiny>.mkb-group .mkb-tile:has(.mkb-compare) .mkb-label{line-height:1.1;margin-block:0}\n.mkb-root .mkb-work [data-w-card] .mkb-tile .mkb-compare{font-size:13px;margin-block:3px;line-height:1.25}\n.mkb-root .mkb-work [data-w-card] .mkb-tile{height:auto}\n.mkb-root .mg29 .mkb-number-pair{max-width:100%;min-width:0}\n.mkb-root .mg29 .mkb-number-pair .mg29-number{min-width:0;max-width:100%}\n.mkb-root .mg29 .mkb-compare{font-size:11px}\n"+".mkb-modal .mkb-work .v331{grid-template-columns:minmax(0,1fr);gap:10px;min-width:0;padding:14px}\n.mkb-modal .v331 [hidden]{display:none!important}\n.mkb-modal .v331 h3,.mkb-modal .v331 .mkx-field{margin:0}\n.mkb-modal .v331 small,.mkb-modal .v331 [data-w-status331]{line-height:1.55;color:#516574;font-size:13px}\n.mkb-modal .v331 .v331-line,.mkb-modal .v331 .v331-actions{display:flex;gap:7px;align-items:end;flex-wrap:wrap}\n.mkb-modal .v331 .v331-line .mkx-field{flex:1 1 150px;min-width:0}\n.mkb-modal .mkb-work .v331 button{min-height:32px;max-width:100%;overflow-wrap:anywhere;white-space:normal;cursor:pointer}\n.mkb-modal .mkb-work .v331 button:disabled{cursor:default}\n.mkb-modal .v331 .v331-rows,.mkb-modal .v331 .v331-fields{border:1px solid #cbdadf;background:#fff;border-radius:7px;overflow:auto;max-height:202px;overscroll-behavior:contain}\n.mkb-modal .v331 .v331-fields{max-height:160px}\n.mkb-modal .mkb-work .v331 .v331-fields button,.mkb-modal .v331 .v331-option{display:flex;align-items:center;gap:10px;width:100%;min-height:33px;padding:6px 10px;text-align:start;justify-content:flex-start;box-sizing:border-box;background:white;color:#183a50;border:none;border-radius:0;border-bottom:1px solid #edf1f4;font-size:14px;cursor:pointer;line-height:1.4}\n.mkb-modal .v331 bdi{white-space:pre-wrap;overflow-wrap:anywhere;min-width:0}\n.mkb-modal .v331 .v331-option:has(input:checked){background:#e5f5ef;color:#005c51;font-weight:600}\n.mkb-modal .mkb-work .v331 .v331-fields button:hover,.mkb-modal .v331 .v331-option:hover{background:#f1f6f9}\n.mkb-modal .v331 .v331-option:focus-within{outline:2px solid #00736a;outline-offset:-2px}\n.mkb-modal .mkb-work .v331 input[type=checkbox]{appearance:auto;width:16px;height:16px;margin:0;min-height:0;flex:none;accent-color:#006b60}\n.mkb-modal .mkb-work .v331 [data-act33=include],.mkb-modal .mkb-work .v331 [aria-pressed=true]{background:#006c61;color:white;border-color:#006c61}\n.mkb-modal .mkb-work .v331 [data-act33=exclude]{color:#862a38;border-color:#d5acb3}\n.mkb-modal .mkb-work .v331 [data-act33^=saved331-]{color:#005c51;background:#ecf7f3;border-color:#b7dad2}\n.mkb-modal .v331 [data-w-picker331]{display:grid;grid-template-columns:minmax(0,1fr);gap:7px}\n.mkb-modal .v331 summary{cursor:pointer;font-size:13px;color:#456072}\n.mkb-modal .v331 details[open] summary{margin-bottom:6px}\n.mkb-modal .v331 [data-w-result33]:empty{display:none}\n.mkb-modal .mkb-work [data-w-tools331][hidden],.mkb-modal .mkb-work [data-w-note331]:empty{display:none!important}\n.mkb-modal .mkb-work [data-w-note331]{color:#14594f;font-size:13px;line-height:1.5;overflow-wrap:anywhere;margin:6px 0}\n.mkb-modal .mkb-work [data-w-tools331]{flex-wrap:wrap;gap:5px;margin-block:7px}\n"+".mkb-modal .m33-pane{position:absolute;inset:0;z-index:100;background:#fff;overflow:auto;padding:18px 24px;display:flex;flex-direction:column;gap:12px;overscroll-behavior:contain}\n.mkb-modal .m33-pane[hidden]{display:none!important}\n.mkb-modal .m33-pane h3{margin:0;flex:1}\n.mkb-modal .m33-line{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n.mkb-modal .m33-line .mkx-field{flex:1 1 130px;min-width:0;margin:0}\n.mkb-modal .m33-titles,.mkb-modal .m33-filter{border:1px solid #d5e2e2;padding:12px;margin:0 0 10px;border-radius:7px;display:grid;gap:9px}\n.mkb-modal .m33-titles small{color:#4d6868}\n.mkb-modal .m33-pane textarea,.mkb-modal .m33-pane select,.mkb-modal .m33-pane input{box-sizing:border-box;padding:9px;border:1px solid #bdd0d1;border-radius:6px;background:white;color:#163338}\n.mkb-modal .m33-pane input{flex:1;min-width:120px}\n.mkb-modal .mkb-work .m33-pane textarea{width:100%;min-height:120px;font:15px/1.55 Consolas,monospace;white-space:pre-wrap;resize:vertical}\n.mkb-modal .m33-pane .m33-items{flex:1;min-height:92px;overflow:auto;overscroll-behavior:contain}\n.mkb-modal .m33-pane p,.mkb-modal [data-w-result33]{white-space:pre-wrap;overflow-wrap:anywhere;margin:0;color:#225856}\n.mkb-modal .mkb-work button[data-act33=\"savefx\"],.mkb-modal .mkb-work button[data-act33^=\"link\"]{background:#006c61;color:white}\n.mkb-modal .m33-items button{margin-inline-start:6px}\n.mkb-modal .mkb-work button.m33-fx{color:#006b62;margin-block:5px}\n.mkb-modal .mkb-work .mkx-tabs{flex-wrap:nowrap;overflow:auto}\n.mkb-modal .mkb-work .mkx-tabs button{padding:8px 5px;font-size:13px}\n.mkb-modal .mkb-work .mkx-tabs button span{margin-inline-start:4px}\n.mkb-modal .mkb-work .mkx-tabs button svg{width:14px}\n"+".mkb-modal[data-editing]{background:white;color:#203137;border-radius:12px}\n.mkb-modal[data-editing] :is(.mkb-modal-title,.mkb-modal-hint,.mkb-work,button,input,select,label,summary,h3,.mkx-eyebrow){font-family:MKHebrew32,\"Segoe UI\",Arial,sans-serif!important;letter-spacing:normal}\n.mkb-modal[data-editing] .mkb-modal-head{background:white;border-bottom:1px solid #dde5e4;padding-block:10px}\n.mkb-modal[data-editing] .mkb-modal-title{color:#162b2c;font-weight:600;font-size:19px}\n.mkb-modal[data-editing] .mkb-modal-hint{color:#516363}\n.mkb-modal[data-editing] .mkb-modal-close{background:white;color:#344646;border:1px solid #dae3e1}\n.mkb-modal .mkb-work .mkx-tabs{display:flex;flex-wrap:wrap;gap:0 2px;overflow:visible}\n.mkb-modal .mkb-work .mkx-tabs button{padding:9px 6px;font-size:13px;flex:1 0 auto;white-space:nowrap;border-radius:0}\n.mkb-modal .mkx-tabs [aria-pressed=true]{background:white;color:#00685e;border-bottom-color:#00796b}\n.mkb-modal .mkx-sample{background:#f6f8f8;border-color:#dfe7e6}\n.mkb-modal .mkb-work :is(.mkb-edit,input,select,textarea,.mkb-work-row,.mkx-group){border-radius:6px;box-shadow:none}\n.mkb-modal .mkb-work .mkb-work-row[data-shown=\"1\"]{border-color:#8ebdb5;background:#f3faf8}\n.mkb-modal .mkb-work .mkb-work-foot{background:white;box-shadow:none;border-color:#dfe7e6}\n.mkb-modal .mkb-work .mkb-primary{background:#006c61;border-color:#006c61;color:white}\n.mkb-modal .mkb-work :focus-visible{outline:2px solid #008477;outline-offset:1px}\n.mkb-work .line32{display:flex;align-items:center;gap:10px;justify-content:space-between;padding:9px 0;border-bottom:1px solid #e2e9e7;flex-wrap:wrap}\n.mkb-work .line32 bdi{flex:1;min-width:90px;overflow-wrap:anywhere}\n.mkb-work :is(.filter32,.line32 input){padding:7px 10px;box-sizing:border-box;border:1px solid #bfcfcd;background:#fff;color:#203137;min-width:0;max-width:100%}\n.mkb-work .filter32{width:100%;margin-bottom:8px}\n.mkb-work .obj32{padding:10px 12px;border:1px solid #dfe7e6;border-radius:6px;margin-bottom:12px}\n.mkb-work .obj32 summary{cursor:pointer;font-weight:600}\n.mkb-work .obj32 label{margin-top:10px}\n.mkb-work [data-w-invalid32]{color:#a22832}\n.mkb-work [data-w-dock32] .mkb-import>summary{display:none}\n.mkb-work [data-w-dock32][hidden],.mkb-work [data-slot][hidden]{display:none!important}\n@media(max-width:760px),(max-height:600px){.mkb-modal .mkb-work .mkx-tabs{flex-wrap:nowrap;overflow-x:auto}.mkb-modal .mkb-work .mkx-tabs button{padding:6px 8px}}\n@font-face{font-family:MKHebrew32;font-weight:400;font-display:swap;unicode-range:U+0590-05FF,U+FB1D-FB4F;src:url(data:font/woff;base64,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) format(\"woff\")}@font-face{font-family:MKHebrew32;font-weight:600;font-display:swap;unicode-range:U+0590-05FF,U+FB1D-FB4F;src:url(data:font/woff;base64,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) format(\"woff\")}"));
        document.head.appendChild(st);
      }

      var perMeasure=p.layoutMode!=="single" && p.layoutMode!=="grid";
      var grid=p.layoutMode==="grid";
      var preset=Object.prototype.hasOwnProperty.call(PRESETS,p.mkpPreset)?PRESETS[p.mkpPreset]:PRESETS.classic;
      var globalCss=visualCss(p.mkpCss);
      var editing=mode(self)==="edit";
      var rawCube=objectProps&&objectProps.qHyperCubeDef;
      var heb=p.language==="he";
      var mismatch=objectProps&&(editing||rawCube&&Array.isArray(rawCube.qDimensions))&&
        !compatibleLayout(layout,objectProps,!editing&&!!activeAxis(p));
      // Never transfer targets or formatting across a known column mismatch.
      if(mismatch||mDefs&&mDefs.length!==measures.length)mDefs=null;
      var mismatchMessage=heb?"הנתונים אינם מסונכרנים. סגור ורענן את האובייקט לפני עריכה.":"Data out of sync. Close and refresh the object before editing.";
      var canManage=editing && objectProps && self.backendApi && typeof self.backendApi.applyPatches==="function";
      var host=$element[0]||$element;
      var layoutId=objectKey(layout), propsId=objectKey(objectProps);
      var liveId=layoutId&&propsId&&layoutId!==propsId?"":layoutId||propsId;
      if(!canManage||!liveId){
        forgetEditor(layoutId||liveId,host);
        editorFrames.delete(host);
        editorOpeners.delete(host);
      }
      var grouped29=p.layoutMode==="grouped"||dimCount===2;
      if(grouped29){perMeasure=false;grid=false;}
      var trend = !grouped29 && dimCount === 1 && p.dimMode === "trend";
      var captionMode=/^(above|below)$/.test(p.mkpDimensionCaption)?p.mkpDimensionCaption:"";
      var inlineCaption=false;
      var showRowTitle = dimCount > 0 && p.showRowTitle !== false;
      var wrapTiles = p.wrapTiles === true;
      var align = /^(flex-start|center|flex-end)$/.test(p.align) ? p.align : "flex-start";
      var gap = safeNum(p.gap,0,60,8);
      var lineGap = safeNum(p.lineGap,0,60,8);
      var widthFixed = p.widthMode === "fixed";
      var heightFixed = p.heightMode === "fixed";
      var tw = safeNum(p.width,60,800,180);
      var minW = safeNum(p.minWidth,40,400,90);
      var th = safeNum(p.height,30,600,100);
      var radius = safeNum(p.radius,0,40,6);

      var showLabel = p.showLabel !== false;
      var labelOnTop = p.labelOnTop !== false;
      var showSub = p.showMeasureSub !== false;
      var labelSize = safeNum(p.labelSize,8,60,14);
      var valueSize = safeNum(p.valueSize,10,120,32);
      var bg = preset.bg || colorOf(p.bgColor, "#fafcff");
      var lc = preset.label || colorOf(p.labelColor, "#6b7280");
      var vc = preset.value || colorOf(p.valueColor, "#144486");
      var bc = preset.border || colorOf(p.borderColor, "#d1d5db");
      var showBorder = p.showBorder !== false;
      var condLabel = p.condLabel === true;

      var iconPos = p.iconPos === "right" ? "row-reverse" : "row";
      var iconSize = safeNum(p.iconSize,8,120,24);

      var kpiSource = p.kpiSource || "total";
      var sparkType = p.sparkType || "line";
      var sparkHeight = safeNum(p.sparkHeight,10,200,36);
      var sparkWidth = safeNum(p.sparkWidth,1,8,2);
      var sparkColor = colorOf(p.sparkColor, "#144486");

      function cellText(c) { return cellText33(c); }
      function stateOf(row) { return row && row[0] && row[0].qState; }
      function numeric(c) { return c && !c.qIsNull && typeof c.qNum==="number" ? c.qNum : NaN; }
      function validSelection(t) { return Number.isInteger(t.elem) && t.elem>=0 && !/^(L|XL)$/.test(t.state||""); }

      var visuals28=measures.map(function(_,i){return visual28(mDefs&&mDefs[i]&&mDefs[i].mkpVisual);});
      // Build one tile object
      function makeTile(i, valCell, attrCell, label, sub, elem, series, state, period, unavailable) {
        var m = measures[i] || {};
        var md = (mDefs && mDefs[i]) || {};
        var fixedIcon = md.mkbIcon !== undefined ? md.mkbIcon : m.mkbIcon;
        var sparkOn = md.mkbSparkline !== undefined ? md.mkbSparkline : m.mkbSparkline;
        var iconExpr = attrText(getAttr(attrCell, 1));
        var iconKey=iconExpr.trim()?resolveIcon(iconExpr):staticIcon(p,md,fixedIcon,i);
        return {
          label: label,zero33:cellNumber(valCell)===0,
          name33:px33(md.mkpName33,0),dim33:px33(md.mkpDim33,0),
          cap33:dimCount&&!trend&&!grouped29?(md.mkpCaption33||captionMode):"",simpleTitle335:!dimCount&&!grouped29?md.mkpCaption33:"",
          visual:visuals28[i],amount:visuals28[i]?cellNumber(valCell):NaN,base:visuals28[i]?cellNumber(getAttr(attrCell,7)):NaN,
          previewCell:editing?valCell:null,previewAttrs:editing?attrCell:null,exprIcon:!!iconExpr.trim(),
          detailName:(measures.length>1||inlineCaption)&&dimCount&&!trend&&m.qFallbackTitle&&m.qFallbackTitle!==label?m.qFallbackTitle+" · "+label:label,
          sub: inlineCaption||md.mkpCaption33?"":sub, caption:dimCount&&!trend&&!grouped29&&/^(above|below)$/.test(md.mkpCaption33||captionMode)?m.qFallbackTitle:"",
          value: unavailable ? (heb ? "סה״כ לא זמין" : "Total unavailable") : cellText(valCell),
          state:state, period:period, measure:i, tooltip:typeof md.mkbTooltip==="string"?md.mkbTooltip.slice(0,1000):"",
          css:visualCss(md.mkpMeasureCss)+visualCss(attrText(getAttr(attrCell,4))),
          dynamicCss:attrText(getAttr(attrCell,4)),
          meta:tooltipData(md,valCell,attrCell,heb),
          goal:goalData(md,valCell,attrCell,p,heb,rawCube&&rawCube.qMeasures&&rawCube.qMeasures[i]),band:bandInfo(md,valCell,heb),tipTrend:md.mkpTipTrend===true,
          sheet:safeSheetId(md.mkpDetailsSheet),
          elem: elem,
          valueColor: attrColor(getAttr(attrCell, 0)),
          iconKey: unavailable ? null : iconKey,
          iconColor: attrColor(getAttr(attrCell, 2)),
          bg: attrColor(getAttr(attrCell, 3)),
          series: series && sparkOn !== false ? series : null
        };
      }

      inlineCaption=!!(captionMode&&dimCount&&!trend);
      if(inlineCaption)showRowTitle=false;
      // Build groups (lines) of tiles
      var groups = [], hiddenSeries=false, mixedDates=false;

      if(grouped29){
        var bucket29=new Map(),slots29=new Map();
        rows.forEach(function(row){
          if(!row||dimCount&&(!row[0]||dimCount===2&&!row[1]))return;
          var a=dimCount?row[0]:null,b=dimCount===2?row[1]:null;
          var label=a?cellText(a):"";
          var id=a?JSON.stringify([a.qElemNumber,label]):"all";
          var cat=b?JSON.stringify([b.qElemNumber,cellText(b)]):"";
          if(b&&!slots29.has(cat))slots29.set(cat,slots29.size);
          measures.forEach(function(m,i){
            var key=id+"|"+(b?i:"all"),name=m.qFallbackTitle||("KPI "+(i+1)),caption=b?cellText(b):name;
            var title=label+(b&&measures.length>1?" · "+name:"");
            if(!bucket29.has(key))bucket29.set(key,{title:title,tiles:[]});
            var cell=row[i+dimCount],md=mDefs&&mDefs[i]||{};
            var t=makeTile(i,cell,cell,caption,"",a?a.qElemNumber:null,null,a&&a.qState);
            t.detailName=[label,b&&cellText(b),name].filter(Boolean).join(" · ");
            t.group31=name31(md.mkpGroup31);t.company29=label;t.category29=cat;t.slot29=b?slots29.get(cat):i;
            t.amount=cellNumber(cell);t.base=cellNumber(getAttr(cell,7));t.bar29=md.mkpBarColor29;
            t.target29=t.goal.mode==="off"?NaN:md.mkpGoalSource==="fixed"?fixedGoal(md.mkpFixedGoal):cellNumber(getAttr(cell,10));
            bucket29.get(key).tiles.push(t);
          });
        });
        groups=Array.from(bucket29.values());
        if(dimCount===2)groups.forEach(function(g){g.tiles.sort(function(a,b){return a.slot29-b.slot29;});});
      } else if (trend) {
        var lastRow=data.known?data.last:null, firstRow=data.first, latestRow;
        if(kpiSource==="latest" && data.known && !data.capped && data.loaded===data.count){
          mixedDates=rows.some(function(row){return row&&row[0]&&!row[0].qIsNull&&!row[0].qIsEmpty&&!Number.isFinite(numeric(row[0]));});
          rows.forEach(function(row){
            if(row && Number.isFinite(numeric(row[0])) && (!latestRow || numeric(row[0])>numeric(latestRow[0])))latestRow=row;
          });
        }
        if(mixedDates)latestRow=null;
        var perM=measures.map(function(m,i){
          var selected=kpiSource==="first"?firstRow:kpiSource==="last"?lastRow:kpiSource==="latest"?latestRow:null;
          var cell=kpiSource==="total" ? hc.qGrandTotalRow && hc.qGrandTotalRow[i] : selected && selected[i+1];
          var period=selected && selected[0] ? selected[0].qText : (kpiSource==="latest" ? (heb?"תאריך לא זמין":"Latest numeric date unavailable") : kpiSource!=="total"&&!selected ? (heb?"נקודה לא זמינה":"Data point unavailable") : "");
          var series=rows.map(function(r){
            var point=r&&r[i+1];
            if(expressionFalse(getAttr(point,6))){hiddenSeries=true;return NaN;}
            return numeric(point);
          });
          return {title:m.qFallbackTitle,tile:makeTile(i,cell,cell,m.qFallbackTitle,"",null,series,null,period,kpiSource==="total"&&!cell)};
        });
        if (perMeasure) {
          perM.forEach(function (x) { groups.push({ title: x.title, tiles: [x.tile] }); });
        } else {
          groups.push({ title: "", tiles: perM.map(function (x) { return x.tile; }) });
        }
      } else if (perMeasure) {
        measures.forEach(function (m, i) {
          var g = { title: m.qFallbackTitle, tiles: [] };
          if (dimCount === 0) {
            var r0 = rows[0] || [];
            g.tiles.push(makeTile(i, r0[i], r0[i], m.qFallbackTitle, "", null, null));
          } else {
            rows.forEach(function (row) {
              if (!row || !row[0]) return;
              g.tiles.push(makeTile(i, row[i + 1], row[i + 1], row[0].qText, "", row[0].qElemNumber, null, stateOf(row)));
            });
          }
          groups.push(g);
        });
      } else {
        var g1 = { title: "", tiles: [] };
        if (dimCount === 0) {
          var r1 = rows[0] || [];
          measures.forEach(function (m, i) {
            g1.tiles.push(makeTile(i, r1[i], r1[i], m.qFallbackTitle, "", null, null));
          });
        } else {
          rows.forEach(function (row) {
            if (!row || !row[0]) return;
            measures.forEach(function (m, i) {
              g1.tiles.push(makeTile(i, row[i + 1], row[i + 1], row[0].qText,
                measures.length > 1 ? m.qFallbackTitle : "", row[0].qElemNumber, null, stateOf(row)));
            });
          });
        }
        groups.push(g1);
      }

      // Render
      var all = [];
      var dir=/^(rtl|auto)$/.test(p.direction)?p.direction:"ltr";
      var advanced=p.mkpTooltipMode==="panel"&&!editing, infoId=advanced?tooltipId(host):"";
      var analysis=mode(self)==="analysis";
      var canNavigate=analysis&&qlik&&qlik.navigation&&typeof qlik.navigation.gotoSheet==="function";
      var objectSheet=canNavigate?safeSheetId(p.mkpDetailsSheet):"";
      var currentAxis=activeAxis(p);
      var choices=analysis&&!mismatch&&objectProps&&self.backendApi&&typeof self.backendApi.applyPatches==="function"&&
        (p.mkpAxisSwitcher===true||currentAxis)?axisOptions(p,objectProps):[];
      var canSwitch=choices.length>0||!!(analysis&&(!layoutId||!propsId||layoutId===propsId)&&currentAxis&&objectProps&&objectProps.qHyperCubeDef&&
        Array.isArray(objectProps.qHyperCubeDef.qDimensions)&&objectProps.qHyperCubeDef.qDimensions.length===1&&self.backendApi&&typeof self.backendApi.applyPatches==="function");
      var hiddenCount=0,zeroCount33=0;
      groups=groups.map(function(g){
        var visible=g.tiles.filter(function(t){
          if(rawCube&&rawCube.qSuppressZero===true&&t.zero33){zeroCount33++;return false;}
          if(t.meta.hide&&!editing){hiddenCount++;return false;}
          return true;
        });
        return {title:g.title,tiles:visible};
      }).filter(function(g){return g.tiles.length;});
      var smart=p.mkpSmartDensity!==false;
      var availableHeight=host.clientHeight||0;
      var rowCount=groups.reduce(function(n,g){
        var cols=grid?Math.max(1,Math.floor(((host.clientWidth||0)-12+gap)/(safeNum(p.mkpGridMin,90,380,150)+gap))):1;
        return n+(grid&&host.clientWidth?Math.ceil(g.tiles.length/cols):1);
      },0);
      var rowHeight=heightFixed?th:availableHeight&&rowCount?
        Math.max(1,(availableHeight-12-(rowCount-1)*Math.max(gap,lineGap)-
          (perMeasure&&showRowTitle?groups.length*(Math.max(labelSize,10)*1.2+4):0))/rowCount):Infinity;
      // A short, single KPI strip can use the outer vertical gutter. Keep
      // intrinsic row sizing for wrapped layouts, notices and grouped visuals.
      var strip301=smart&&!grouped29&&groups.length===1&&rowCount===1&&(grid||!wrapTiles)&&
        !canSwitch&&!objectSheet&&!(perMeasure&&showRowTitle)&&!mismatch&&
        availableHeight>0&&availableHeight<=156;
      if(strip301)rowHeight=heightFixed?Math.min(th,availableHeight):availableHeight-2;
      var tight=rowHeight<127,tiny=rowHeight<94;
      var fitRow=!grouped29&&heightFixed&&groups.length===1&&!canSwitch&&!objectSheet&&!(perMeasure&&showRowTitle)&&!mismatch&&
        !hc.qCalcCondMsg&&!(hc.qError&&hc.qError.qErrorCode)&&data.loaded>=data.count&&data.known&&!mixedDates&&!hiddenSeries;
      var html = '<div class="mkb-root'+(strip301?' mkb-strip301'+(rowHeight>=112?' mkb-room301':''):'')+(fitRow?' mkb-fit-row':'')+(smart?' mkb-smart'+(tight?' mkb-tight':'')+(tiny?' mkb-tiny':''):'')+
        '" dir="'+dir+'" style="gap:' + lineGap + 'px">';
      if(canSwitch||objectSheet){
        html+='<div class="mkb-reader-tools">';
        if(canSwitch){
          var savedD=objectProps.qHyperCubeDef.qDimensions[0];
          html+='<label>'+(heb?"ציר":"Axis")+' <select class="mkb-axis-select" aria-label="'+(heb?"ציר להפעלה זו":"Axis for this session")+'">'+
            '<option value="base"'+(!currentAxis?' selected':'')+'>'+esc(axisLabel(savedD,heb?"ציר שמור":"Saved axis"))+(heb?" (מקור)":" (saved)")+'</option>';
          if(p.mkpAxisSwitcher===true)choices.forEach(function(option){
            html+='<option value="'+option.key+'"'+(currentAxis===option.key?' selected':'')+'>'+
              esc(axisLabel(option.dim,(heb?"חלופה ":"Preset ")+(option.index+1)))+'</option>';
          });
          if(currentAxis && (p.mkpAxisSwitcher!==true||!choices.some(function(o){return o.key===currentAxis;}))){
            html+='<option value="'+currentAxis+'" selected disabled>'+(heb?"ציר זמני":"Temporary axis")+'</option>';
          }
          html+='</select></label><span class="mkb-reader-hint">'+(heb?"להפעלה זו בלבד":"This session only")+'</span>';
        }
        if(objectSheet)html+='<button type="button" class="mkb-sheet-button">'+esc(typeof p.mkpDetailsSheetLabel==="string"&&p.mkpDetailsSheetLabel.trim()?p.mkpDetailsSheetLabel.slice(0,120):(heb?"גיליון פירוט":"Detail sheet"))+'</button>';
        html+='</div>';
      }
      function notice(message){html+='<div class="mkb-status" role="status">'+esc(message)+'</div>';}
      var condition=typeof hc.qCalcCondMsg==="string"?hc.qCalcCondMsg.trim():"";
      var engineError=hc.qError&&hc.qError.qErrorCode;
      var blocked=!!engineError||!!(condition&&!data.loaded);
      if(blocked){
        notice(condition|| (heb?"לא ניתן לחשב את המדדים":"Calculation unavailable"));
        groups=[];hiddenCount=0;
      }else{
        if(mismatch)notice(heb?"נתוני המדדים אינם מסונכרנים. יש לרענן.":"Measures out of sync. Refresh the object.");
        else if(!mDefs||mDefs.length!==measures.length)notice(heb?"חלק מההגדרות לא זמינות. יש לרענן.":"Measure settings unavailable. Refresh the object.");
        if(!data.known&&dimCount)notice(heb?"נתונים חלקיים. מספר השורות אינו ידוע":"Partial data. Row count unknown.");
        if(mixedDates)notice(heb?"תאריך לא מספרי. לא ניתן לזהות את התאריך האחרון.":"Non-numeric date. Latest date cannot be verified.");
        if(hiddenSeries&&kpiSource==="total")notice(heb?"הסכום של Qlik עשוי לכלול נקודות מוסתרות.":"Qlik totals may include hidden points.");
      }
      if(!blocked&&data.loaded<data.count && (dimCount || !data.loaded)){
        html+='<div class="mkb-status" role="status">'+(heb?"נתונים חלקיים":"Partial data")+': '+data.loaded+' / '+data.count+
          (data.capped?(heb?" (מגבלת תצוגה)":" (display limit)"):"")+'</div>';
      }
      var modalId, managerText=heb?"ניהול מדדים":"KPI Manager";
      if(canManage){
        modalId=managerIds.get(host);
        if(!modalId){modalId="mkp-manager-"+(++managerSeq);managerIds.set(host,modalId);}
        var duplicate=heb?"שכפל":"Duplicate", closeText=heb?"סגור":"Close";
        html+='<dialog class="mkb-modal" dir="'+(heb?"rtl":dir)+'" id="'+modalId+'" aria-labelledby="'+modalId+'-title">'+
          '<header class="mkb-modal-head"><div><h2 class="mkb-modal-title" id="'+modalId+'-title">'+managerText+'</h2>'+
          '<p class="mkb-modal-hint"></p></div><button type="button" class="mkb-modal-close" aria-label="'+closeText+'">×</button></header>'+
          '<div class="mkb-modal-body"><div class="mkb-home"'+(mismatch?'':' hidden')+'>';
        var stored=objectProps.qHyperCubeDef||{}, storedM=Array.isArray(stored.qMeasures)?stored.qMeasures.length:0,
          storedD=Array.isArray(stored.qDimensions)?stored.qDimensions.length:0, issues=identityFixes(stored).length;
        html+='<details class="mkb-diagnostics"><summary>'+(heb?"אבחון נתונים":"Data diagnostics")+'</summary>'+
          '<p>'+(heb?"שמור באובייקט: ":"Saved in object: ")+storedM+(heb?" מדדים, ":" measures, ")+storedD+(heb?" ממדים.":" dimensions.")+'</p>'+
          '<p>'+(heb?"זמין בתצוגה: ":"Returned by engine: ")+measures.length+(heb?" מדדים, ":" measures, ")+dimCount+(heb?" ממדים.":" dimensions.")+'</p>'+
          (!storedD?'<p>'+(heb?"אין ממד פעיל.":"No active dimension; a measures-only KPI is valid.")+'</p>':'')+
          (issues?'<p>'+(heb?"מזהי לקוח חסרים או כפולים: ":"Missing or duplicate client IDs: ")+issues+'</p>'+
            '<button type="button" class="mkb-edit" data-action="repair-ids">'+(heb?"תקן מזהי לקוח":"Repair client IDs")+'</button>':'')+'</details>';
          if(!mismatch)html+='<details class="mkb-import" hidden><summary>'+(heb?"ייבוא מדדים":"Import measures")+'</summary>'+
          '<button type="button" class="mkb-edit" data-find-charts hidden>'+(heb?"חיפוש תרשים לפי שם":"Find chart by name")+'</button><div class="mkb-finder" hidden></div>'+
          '<p>'+(heb?"בחרו מדד מגיליון באפליקציה הזאת והעתיקו לכאן. התרשים המקורי לא ישתנה.":"Choose an existing KPI in this app and copy its measures here. The source card is not replaced.")+'</p>'+
          '<div class="mkb-import-toolbar"><input class="mkb-modal-search" data-import-id type="text" maxlength="128" aria-label="'+
          (heb?"מזהה תרשים":"Chart object ID")+'" placeholder="'+(heb?"מזהה תרשים":"Chart object ID")+'">'+
          '<button type="button" class="mkb-edit" data-import-preview>'+(heb?"תצוגה מקדימה":"Preview chart")+'</button>'+
          '<button type="button" class="mkb-edit" data-import-master>'+(heb?"מדדי מאסטר":"Master measures")+'</button>'+
          '<button type="button" class="mkb-edit" data-import-legacy>'+(heb?"Multi KPI ישן":"Legacy Multi KPI")+'</button></div>'+
          '<div data-legacy-options class="mkb-legacy-options" hidden><p data-legacy-report></p>'+
          '<label><input type="checkbox" data-legacy-dim> '+(heb?"העתק ממד אם ריק":"Copy one dimension if empty")+'</label>'+
          '<label><input type="checkbox" data-legacy-css> '+(heb?"העתק CSS תואם אם ריק":"Copy compatible CSS if empty")+'</label>'+
          '<pre data-legacy-css-preview dir="ltr" hidden></pre></div>'+
          '<div data-import-status role="status"></div><input data-import-filter hidden type="search" class="mkb-modal-search" aria-label="'+
          (heb?"סינון תצוגה מקדימה":"Filter preview")+'" placeholder="'+(heb?"סינון תצוגה מקדימה":"Filter preview")+'">'+
          '<label data-native-pair-wrap hidden><input type="checkbox" data-native-pair> '+(heb?"הצג את הערך השני לצד הראשון":"Keep the second value next to the first")+'</label>'+
          '<div class="mkb-import-list" data-import-list></div><button type="button" class="mkb-edit" data-import-apply disabled>'+
          (heb?"הוסף מדדים":"Add measures")+'</button></details>';
          html+='</div><div class="mkb-work" hidden></div></div><footer class="mkb-modal-foot"><div class="mkb-edit-status" role="status" aria-live="polite"></div></footer></dialog>';
      }
      if(editing&&!blocked)measures.forEach(function(m,i){
        const e=m&&m.qError;
        if(e&&e.qErrorCode)notice((heb?"שגיאת חישוב במדד ":"Measure calculation error ")+(i+1)+" · "+e.qErrorCode+" "+String(e.qErrorMessage||"").slice(0,200));
      });
      if(!blocked&&(!measures.length || (!data.loaded && !trend))){
        html+=canManage&&!measures.length&&!mismatch?'<button class="mkb-edit mkb-primary" type="button" data-empty-create>'+(heb?"+ יצירת מדד ראשון":"+ Create first KPI")+'</button>':'<div class="mkb-status" role="status">'+(heb?"אין נתונים":"No data")+'</div>';
        groups=[];
      }
      if(zeroCount33&&!groups.length&&!blocked)notice(heb?"כל הערכים הם אפס או מוסתרים":"All values are zero or hidden");
      if(!zeroCount33&&hiddenCount&&!groups.length)html+='<div class="mkb-status" role="status">'+(heb?"המדדים מוסתרים לפי התנאים":"All cards are hidden by their conditions")+'</div>';
      var fast=analysis&&!editing&&!canManage&&!advanced&&!canSwitch&&!objectSheet&&!blocked&&!mismatch&&
        !all.length&&groups.length>0&&host.nodeType===1&&typeof document.createElement==="function"&&
        !(canNavigate&&groups.some(function(g){return g.tiles.some(function(t){return t.sheet;});}));
      var plan30=fast?{shell:"",items:[],frames:[],bars:[],grouped:grouped29}:null;
      if(grouped29){
        if(editing&&dimCount===2)notice(heb?"הממד הראשון קובע את הכרטיס והשני את העמודות.":"First dimension groups cards. Second dimension supplies columns.");
        if(fast){plan30.shell=html;html="";}
        html+=groupedMarkup29({plan:plan30,props:p,groups:groups,all:all,heb:heb,analysis:analysis,valid:validSelection,
          gap:gap,dims:dimCount,advanced:advanced,navigate:canNavigate,info:infoId,css:globalCss,
          bg:bg,border:showBorder,bc:bc,vc:vc,lc:lc,size:valueSize,label:labelSize,partial:dimCount&&(!data.known||data.loaded<data.count)});
      }else groups.forEach(function (g) {
        html += '<div class="mkb-group' + (heightFixed ? "" : " mkb-fillh") + '">';
        var rowTitle33=perMeasure&&showRowTitle&&!g.tiles[0].cap33;
        if (rowTitle33) {
          html += '<div class="mkb-title" style="font-size:' + (g.tiles[0].name33||Math.max(labelSize, 10)) + "px;color:" + lc + '">' + esc(g.title) + "</div>";
        }
        html += '<div class="mkb-line ' + (grid ? "mkb-grid" : wrapTiles ? "mkb-wrapon" : "mkb-nowrap") +
          '" style="gap:' + gap + "px;justify-content:" + align + (grid?';--mkp-grid-min:'+safeNum(p.mkpGridMin,90,380,150)+'px':'')+'">';

        if(fast){plan30.frames.push(html);html="";plan30.frames.push(g.tiles.length);}
        g.tiles.forEach(function (t) {
          var idx = all.length;
          all.push(t);
          var clickable = validSelection(t) && analysis;
          var measureKeyId=clickable&&clientId(objectProps&&objectProps.qHyperCubeDef&&objectProps.qHyperCubeDef.qMeasures&&objectProps.qHyperCubeDef.qMeasures[t.measure]);
          var focusKey=clickable?esc(JSON.stringify([layoutId,measureKeyId||t.measure,t.elem,t.label])):"";
          var selected=/^(S|L|XS|XL)$/.test(t.state||"");

          var tileBg = t.bg || bg;
          var valColor = t.valueColor || vc;
          var nameColor = condLabel && t.valueColor ? t.valueColor : lc;
          var icoColor = t.iconColor || valColor;

          var s = "background:" + tileBg + ";border-radius:" + radius + "px;" +
            (showBorder ? "border:1px solid " + bc + ";" : "");
          s += widthFixed
            ? "flex:0 0 " + tw + "px;width:" + tw + "px;"
            : "flex:1 1 0;min-width:" + minW + "px;";
          if (heightFixed) s += "height:" + th + "px;";
          if(grid)s+="width:auto;min-width:0;";
          var sheet=canNavigate?t.sheet:"", wrapActions=advanced||!!sheet;
          if(wrapActions)html+='<div class="mkb-card-wrap'+(advanced&&sheet?' mkb-two-actions':'')+'" style="'+
            (grid?'width:auto;min-width:0;':widthFixed?'flex:0 0 '+tw+'px;width:'+tw+'px;':'flex:1 1 0;min-width:'+minW+'px;')+
            (heightFixed?'height:'+th+'px;':'')+'">';
          s+=globalCss+t.css;
          if(strip301&&!t.visual){
            var pads301=Array.from(s.matchAll(/(?:^|;)\s*padding:\s*(\d+)(?:px)?(?=;|$)/g));
            var pad301=pads301.length?Number(pads301[pads301.length-1][1]):5;
            s+="padding-block:"+Math.min(pad301,rowHeight<124?2:4)+"px;";
          }
          if(s.includes("--mkp-title:"))nameColor="var(--mkp-title,"+nameColor+")";
          if(s.includes("--mkp-symbol:"))icoColor="var(--mkp-symbol,"+icoColor+")";
          if(smart)s+="--mkp-fit-config:"+valueSize+"px;--mkp-chars:"+Math.max(4,Math.min(40,String(t.value==null?"":t.value).replace(/[\u200e\u200f\u2066-\u2069]/g,"").length))+";";
          if(t.goal.mode!=="off"||t.goal.ref)s+="--mkp-label-color:"+nameColor+";";

          var mainOverride33=dimCount&&!trend?t.dim33:t.name33;
          var labelPx33=mainOverride33||labelSize;
          var labelHtml = showLabel && t.simpleTitle335!=="hidden" && !(rowTitle33 && (!dimCount||trend))
            ? '<div class="mkb-label" style="font-size:' + labelPx33 + "px;color:" + nameColor + '"' + (p.mkpTooltipMode==="off"||advanced||t.tooltip?'':' title="' + esc(t.label) + '"') + '>' + esc(t.label) + "</div>" +
              (showSub && t.sub
                ? '<div class="mkb-sub" style="font-size:' + (t.name33||Math.max(labelSize - 2, 8)) + "px;color:" + nameColor + '">' + esc(t.sub) + "</div>"
                : "")
            : "";

          var valueHtml = '<div class="mkb-valrow" style="flex-direction:' + iconPos + '">' +
            (t.iconKey ? iconSvg(t.iconKey, iconSize, icoColor) : "") +
            '<div class="mkb-value" style="font-size:var(--mkp-value-size,'+valueSize+'px);color:var(--mkp-value-color,'+valColor+');font-weight:var(--mkp-value-weight,600)">' + esc(t.value) + "</div></div>";

          valueHtml=besideValue(valueHtml,t.goal);
          var captionHtml=showLabel&&t.caption?'<bdi class="mkb-caption"'+(t.name33?' style="font-size:'+t.name33+'px"':"")+(!t.tooltip&&p.mkpTooltipMode!=="off"&&!advanced?' title="'+esc(t.caption)+'"':"")+'>'+esc(t.caption)+'</bdi>':"";
          if(captionHtml)valueHtml=t.cap33==="above"?captionHtml+valueHtml:valueHtml+captionHtml;

          var sparkHtml = t.series ? sparkSvg(t.series, sparkType, sparkHeight, sparkColor, sparkWidth) : "";

          var content=(t.simpleTitle335==="above"||t.simpleTitle335!=="below"&&labelOnTop)?labelHtml+valueHtml:valueHtml+labelHtml,shownGoal=t.goal;
          if(t.visual){
            var vSize=/--mkp-value-size:(\d+)px;/g,vs,px=valueSize;
            while((vs=vSize.exec(s))!==null)px=Number(vs[1]);
            var weights=/--mkp-value-weight:(\d+);/g,wt,bold=700;
            while((wt=weights.exec(s))!==null)bold=Number(wt[1]);
            s+=surface28(t.visual);
            content=compose28(visual33(t.visual,mainOverride33),{title:labelHtml?esc(t.label)+(showSub&&t.sub?'<small'+(t.name33?' style="font-size:'+t.name33+'px"':'')+'>'+esc(t.sub)+'</small>':""):"",value:t.value,goal:t.goal,amount:t.amount,base:t.base,
              labelSize:labelSize,labelColor:nameColor,size:px,weight:bold,color:"var(--mkp-value-color,"+valColor+")",icon:t.iconKey,iconSize:iconSize,iconColor:icoColor});
            if(captionHtml)content=t.cap33==="above"?captionHtml+content:content+captionHtml;
            
          }
          var tag=clickable?"button":"div";
          var desc=(t.detailName||t.label||t.sub||g.title||"KPI")+": "+t.value;
          var goalDescription=[t.band&&t.band.text,t.goal.ring&&t.goal.ring.text,t.goal.progress,t.goal.badge,t.goal.target?t.goal.targetLabel+": "+t.goal.target:"",t.goal.delta&&t.goal.mode==="full"?(heb?"ערך פחות יעד: ":"Value minus target: ")+t.goal.delta:"",t.goal.ref?t.goal.refLabel+": "+t.goal.ref+(t.goal.refDelta?" ("+t.goal.refDelta+")":""):""].filter(Boolean).join(" · ");
          var ariaDescription=goalDescription?desc+" · "+goalDescription:desc;
          var tip=p.mkpTooltipMode==="off"||advanced?"":p.mkpTooltipMode==="enriched"?
            [desc,t.period,t.tooltip].filter(Boolean).join("\n"):[desc,t.tooltip].filter(Boolean).join("\n");
          html += '<'+tag+' class="mkb-tile'+(clickable?' mkb-click':'')+(selected?' mkb-selected':'')+(t.meta.hide&&editing?' mkb-hide-preview':'')+'"'+(clickable?' data-focus-key="'+focusKey+'"':'')+' data-idx="'+idx+'" style="'+s+'"'+
            (clickable?' type="button" aria-label="'+esc(ariaDescription)+'" aria-pressed="'+selected+'"':'')+
            (tip?' title="'+esc(tip)+'"':'')+'>'+content+
            (t.period?'<span class="mkb-period" dir="auto">'+esc(t.period)+'</span>':'')+bandHtml(t.band)+goalHtml(shownGoal,heb)+
            (selected?'<span class="mkb-selected-mark" aria-hidden="true">✓</span>':'')+
            (t.meta.hide&&editing?'<span class="mkb-hide-badge">'+(heb?"מוסתר במצב ניתוח":"Hidden in analysis")+'</span>':'')+sparkHtml+'</'+tag+'>';
          if(wrapActions){
            html+='<span class="mkb-card-actions">';
            if(advanced)html+='<button type="button" class="mkb-info-button" data-idx="'+idx+'" aria-haspopup="dialog" aria-controls="'+infoId+
              '" aria-expanded="false" aria-label="'+esc((heb?"פרטי המדד: ":"KPI details: ")+desc)+'">i</button>';
            if(sheet)html+='<button type="button" class="mkb-sheet-button" data-idx="'+idx+'" title="'+(heb?"גיליון פירוט":"Detail sheet")+
              '" aria-label="'+esc((heb?"גיליון פירוט: ":"Detail sheet: ")+desc)+'">↗</button>';
            html+='</span></div>';
          }
          if(fast){plan30.items.push(html);html="";}
        });

        html += "</div></div>";
      });
      if(advanced&&all.length)html+='<dialog popover="auto" class="mkb-info-panel" dir="'+(heb?"rtl":dir)+'" id="'+infoId+
        '" aria-labelledby="'+infoId+'-title"><header class="mkb-info-head"><h2 class="mkb-info-title" id="'+infoId+
        '-title"></h2><button type="button" class="mkb-info-close" aria-label="'+(heb?"סגור":"Close")+'">×</button></header>'+
        '<dl class="mkb-info-list"></dl><div class="mkp-trend" hidden></div><p class="mkb-info-note" hidden></p></dialog>';
      html += '<div class="mkb-action-status" role="status"></div></div>';

      if(fast){
        plan30.tail=html;plan30.start=plan30.shell;
        plan30.shell=JSON.stringify([grouped29?plan30.start:plan30.frames,html]);
      }
      var previous=host.querySelector&&host.querySelector(".mkb-modal");
      var reopen=!!(canManage&&previous&&previous.open&&editorFrames.get(host)&&editorFrames.get(host).objectId===liveId);
      var oldBody=reopen&&previous.querySelector(".mkb-modal-body");
      var oldSearch=reopen&&previous.querySelector(".mkb-modal-search");
      var focus=document.activeElement, savedFocus=reopen&&focus&&previous.contains(focus)?{
        action:keyOf(focus,"action"), index:keyOf(focus,"idx"), search:focus===oldSearch, close:focus.classList.contains("mkb-modal-close")
      }:null;
      var frameBefore=editorFrames.get(host), moved=reopen&&frameBefore&&frameBefore.moveFocus;
      if(moved&&!moved.used){savedFocus=moved;moved.used=true;}
      var oldTop=oldBody?oldBody.scrollTop:0;
      var oldQuery=oldSearch?oldSearch.value:"";
      var oldIcons=reopen&&previous.querySelector(".mkb-icons");
      var iconState=oldIcons?{
        open:oldIcons.open, query:oldIcons.querySelector("[data-icon-query]")?.value||"",
        topic:oldIcons.querySelector("[data-icon-topic]")?.value||"all",
        scope:oldIcons.querySelector("[data-icon-scope]")?.value||"-1",
        page:Number(oldIcons.dataset.page)||0, saving:oldIcons.dataset.iconSaving==="true", saved:oldIcons.dataset.iconSaved,
        gridTop:oldIcons.querySelector("[data-icon-grid]")?.scrollTop||0
      }:null;
      var oldStudio=reopen&&previous.querySelector(".mkb-studio");
      var studioOpen=!!(oldStudio&&oldStudio.open);
      var oldScope=studioOpen&&oldStudio.querySelector("[data-css-scope]");
      var studioScope=oldScope?oldScope.value:"global";
      var oldKey=analysis&&focus&&focus.classList&&focus.classList.contains("mkb-click")&&host.contains&&host.contains(focus)&&focus.getAttribute("data-focus-key");
      var usesFit29=grouped29||all.some(function(x){return x.visual;});
      if(fast)mount30(host,$element,html,plan30,usesFit29,JSON.stringify([layoutId,grouped29]),select30,current,heightFixed&&grid);
      else{
        fast30.delete(host);
        $element.html(html);observer30(host,usesFit29);if(usesFit29)fit28(host);
      }
      if(oldKey&&host.querySelectorAll){
        var matches=Array.from(host.querySelectorAll(".mkb-click")).filter(function(node){
          return node.getAttribute("data-focus-key")===oldKey;
        });
        if(matches.length===1)matches[0].focus({preventScroll:true});
      }

      if(canManage){
        var dialog=host.querySelector&&host.querySelector(".mkb-modal");
        function editorPresent(){return !!(dialog && host.isConnected!==false && host.querySelector(".mkb-modal")===dialog&&
          editorFrames.get(host)&&editorFrames.get(host).dialog===dialog); }
        function writable(){
          if(!editorPresent()||!dialog.open||mismatch)return false;
          var active=editorFrames.get(host);
          if(!compatibleLayout(layout,objectProps)||active&&active.latest&&!compatibleLayout(active.latest,objectProps)){
            var status=dialog.querySelector(".mkb-edit-status");
            if(status)status.textContent=mismatchMessage;
            return false;
          }
          return true;
        }
        var draft;
        function closeEditor(){if(!draft||draft.exit())dialog.close();}
        var change=function(action,index){
          if(draft&&draft.active()&&action!=="batch-plan")return false;
          if(frame&&action!=="batch-plan")frame.guided=false;
          var saved=objectProps.qHyperCubeDef;
          if(action!=="repair-ids"&&!(index&&index.extra32&&index.extra32.repair)&&saved){
            var ids=(saved.qMeasures||[]).concat(saved.qDimensions||[]).map(clientId).filter(Boolean);
            if(new Set(ids).size!==ids.length){
              dialog.querySelector(".mkb-edit-status").textContent=heb?"תקן מזהים כפולים באבחון נתונים תחילה.":"Repair duplicate client IDs in Data diagnostics first.";
              return false;
            }
          }
          return runManager(self,host,$element,action,index,objectProps,writable,heb);
        };
        var close=dialog&&dialog.querySelector(".mkb-modal-close"),lastTrigger;
        function show(trigger,section,index){
          if(!editorPresent()||mode(self)!=="edit"||typeof dialog.showModal!=="function")return false;
          if(!dialog.open){
            lastTrigger=trigger||editorOpeners.get(host);
            if(lastTrigger)editorOpeners.set(host,lastTrigger);
            try{dialog.showModal();}catch(error){return false;}
          }
          if(draft){frame.guided=true;draft.enter();if(section==="icons"||section==="filters33")draft.page(section);}
          if(section==="manager")section=measures.length?"guided":"wizard";
          if(section==="card"&&draft){frame.guided=true;draft.enter();draft.selectCard(index);}
          if((section==="guided"||section==="links"||section==="wizard")&&draft){frame.guided=true;draft.enter();if(section==="wizard")draft.wizard();if(section==="links")draft.objectNavigation();}
          if(section==="icons"&&!(draft&&draft.active())){
            var region=dialog.querySelector(".mkb-icons"), searchBox=region&&region.querySelector("[data-icon-query]");
            if(region)region.open=true;
            if(searchBox&&typeof searchBox.focus==="function")searchBox.focus();
          }
          return true;
        }
        if(dialog){
          var previousFrame=editorFrames.get(host);
          var frame={host:host,objectId:layoutId||liveId,dialog:dialog,
            pending:reopen&&previousFrame?previousFrame.pending:null,refresh:false,timer:null};
          editorFrames.set(host,frame);
          if(mismatch){
            dialog.querySelector(".mkb-edit-status").textContent=mismatchMessage;
            dialog.querySelectorAll("button").forEach(function(b){if(!b.classList.contains("mkb-modal-close"))b.disabled=true;});
            var diagnostics=dialog.querySelector(".mkb-diagnostics");
            if(diagnostics)diagnostics.open=true;
          }else{
          draft=attachDraft(dialog,self,objectProps,measures,heb,change,editorPresent,p,all,dimCount,(rows[0]||[]).slice(dimCount),data.single335);
          setImportUI(dialog,self,objectProps,layout,editorPresent,heb,function(cmd,payload,labels){return draft&&draft.addImport32(cmd,payload,labels);},draft.current33);
          }

          if(close)close.addEventListener("click",function(event){event.stopPropagation();closeEditor();});
          dialog.addEventListener("click",function(event){ if(event.target===dialog)closeEditor(); });
          dialog.addEventListener("close",function(){
            var target=lastTrigger&&lastTrigger.isConnected&&lastTrigger.tabIndex>=0?lastTrigger:null;
            editorOpeners.delete(host);
            if(editorFrames.get(host)===frame)scheduleEditor(frame);
            if(editorPresent()&&target&&target.isConnected)target.focus();
          });
          dialog.addEventListener("keydown",function(event){
            if(event.key==="Escape"&&dialog.open){event.preventDefault();event.stopPropagation();if(!draft||!draft.dismiss())closeEditor();}
          });
          shieldEditorEvents(dialog);
          registerEditor(liveId,host,function(){return editorPresent()&&mode(self)==="edit";},show);
          var surface=host.querySelector(".mkb-root");
          if(surface&&surface.addEventListener&&draft&&!mismatch){
            surface.addEventListener("contextmenu",function(e){
              if(e.shiftKey||dialog.open||!editorPresent()||mode(self)!=="edit")return;
              var tile=e.target.closest&&e.target.closest(".mkb-tile[data-idx]");
              if(!tile||!surface.contains(tile)||tile.closest(".mkb-root")!==surface)return;
              var item=all[Number(tile.dataset.idx)];
              if(!item||!Number.isInteger(item.measure)||!measures[item.measure])return;
              if(show(tile,"card",item.measure)){e.preventDefault();e.stopPropagation();}
            },true);
          }
          var firstKpi=host.querySelector("[data-empty-create]");
          if(firstKpi)firstKpi.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();show(firstKpi,"wizard");});
          if(reopen&&show(focus&&!previous.contains(focus)?focus:null)){
            if(previousFrame&&previousFrame.guided&&draft){
              frame.guided=true;
              draft.enter();
              var note=dialog.querySelector("[data-w-message]");
              if(note)note.textContent=heb?"השינויים נשמרו.":"Changes saved.";
            }

            if(studioOpen){
              var st=dialog.querySelector(".mkb-studio"), sc=st&&st.querySelector("[data-css-scope]");
              if(st)st.open=true;
              if(sc && Array.from(sc.options).some(function(o){return o.value===studioScope;})){
                sc.value=studioScope;
                sc.dispatchEvent(new Event("change"));
              }
            }
            if(savedFocus&&savedFocus.close&&close)close.focus();
            else if(savedFocus&&savedFocus.action){
              var restored=Array.from(dialog.querySelectorAll("[data-action]")).some(function(button){
                if(!button.disabled&&keyOf(button,"action")===savedFocus.action&&keyOf(button,"idx")===savedFocus.index){
                  button.focus({preventScroll:true});return true;
                }
                return false;
              });
              if(!restored&&moved){
                var row=dialog.querySelector('[data-measure="'+Number(moved.index)+'"]');
                var fallback=row&&row.querySelector("button:not(:disabled)");
                if(fallback)fallback.focus({preventScroll:true});
              }
            }
            var newBody=dialog.querySelector(".mkb-modal-body");
            if(newBody)newBody.scrollTop=oldTop;
            if(iconState&&iconState.open){
              var iconGrid=dialog.querySelector("[data-icon-grid]"), iconSearch=dialog.querySelector("[data-icon-query]");
              if(iconGrid)iconGrid.scrollTop=iconState.gridTop;
              if((iconState.saving||iconState.saved!==undefined)&&iconSearch)iconSearch.focus({preventScroll:true});
            }
          }
        }
        $element.find(".mkb-edit[data-action]").on("click",function(event){
          if(event)event.stopPropagation();
          var action=keyOf(this,"action"), index=Number(keyOf(this,"idx")), currentFrame=editorFrames.get(host);
          if(currentFrame&&(action==="move-up"||action==="move-down")){
            var targetIndex=index+(action==="move-up"?-1:1);
            currentFrame.moveFocus={action:action,index:String(targetIndex),used:false};
            return Promise.resolve(change(action,index)).then(function(ok){
              if(!ok)currentFrame.moveFocus=null;
              return ok;
            });
          }
          return change(action,index);
        });
      }
      if(analysis&&!fast)wireCardKeys(host,current);
      if(advanced)mountTooltip(host,$element,all,current,heb);
      if(!fast&&analysis&&(canNavigate||canSwitch))wireInteractions(host,$element,self,layout,objectProps,all,current,heb);
      if(!fast)$element.find(".mkb-tile.mkb-click").on("click",select30);
      function select30() {
        if (mode(self)!=="analysis") return;
        var t = all[Number(this.dataset ? this.dataset.idx : this.getAttribute("data-idx"))];
        if(current() && t && validSelection(t) && typeof self.selectValues==="function"){
          try{
            Promise.resolve(self.selectValues(0,[t.elem],true)).catch(selectionError);
          }catch(error){selectionError();}
        }
        function selectionError(){
          if(!current())return;
          var status=$element.find(".mkb-action-status");
          if(status && typeof status.text==="function")status.text(heb?"לא ניתן לבצע בחירה":"Selection could not be applied.");
        }
      }

      return true;
  }

  // Keep native expression editors available on demand, using the same property references.
  var nativeFields=extension.definition.items.measures.items;
  Object.keys(nativeFields).forEach(function(k){
    if(k==="nativeHelp"||k==="nativeFields")return;
    if(k==="mkpCompareMode"){nativeFields[k].show=function(d){return !!(d&&d.qDef&&d.qDef.mkpNativeFields||studioAttr(d,7)||attrLink33(d,7));};return;}
    if(k==="mkpBenchmark"){nativeFields[k].show=function(d){return !attrLink33(d,7);};return;}
    nativeFields[k].show=function(item){return !item||!item.qDef||item.qDef.mkpNativeFields===true;};
  });
  var settings33=extension.definition.items.settings.items;
  settings33.managerGroup.items.scope33={component:"text",label:"Object layout controls the whole chart. KPI Manager → Design overrides each measure. · פריסת האובייקט חלה על הכול. עיצוב מדד קודם לברירות המחדל."};
  var global33=settings33.textGroup.items;
  // Preserve references for legacy objects, expose only one editor for shared theme, CSS and tooltip.
  ["preset","globalCss","tooltipMode"].forEach(function(k){global33[k].show=function(){return false;};});
  global33.studio33={component:"text",label:"Theme and CSS → KPI Manager / Design / Object design. Tooltip → KPI Manager / Tooltip."};
  return extension;
});
