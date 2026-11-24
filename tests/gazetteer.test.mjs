import test from 'node:test';
import assert from 'node:assert/strict';
import {gazetteer,nearestPlace,searchPlaces,formatCoordinates,distanceKm} from '../src/lib/gazetteer.ts';

test('every gazetteer place is unique, on the globe and has a note in both languages',()=>{
 assert.equal(new Set(gazetteer.map(place=>place.id)).size,gazetteer.length);
 for(const place of gazetteer){
  assert.ok(place.lat>=-90&&place.lat<=90&&place.lon>=-180&&place.lon<=180,place.id);
  assert.ok(place.note.length>8&&place.noteEn.length>8,place.id);
 }
});
test('places are found by Chinese, English and older names, prefix matches first',()=>{
 assert.equal(searchPlaces('京都')[0].id,'kyoto');
 assert.equal(searchPlaces('reyk')[0].id,'reykjavik');
 assert.equal(searchPlaces('长安')[0].id,'xian');
 assert.deepEqual(searchPlaces('   '),[]);
 assert.ok(searchPlaces('a').length<=8);
});
test('a photo near a known place is matched to it, and a photo far from everything is not',()=>{
 assert.equal(nearestPlace(35.0,135.76)?.id,'kyoto');
 assert.equal(nearestPlace(0,-140),null);
 assert.ok(Math.abs(distanceKm(51.5074,-0.1278,48.8566,2.3522)-344)<5);
 assert.equal(formatCoordinates(-33.86,151.2),'33.86°S 151.20°E');
});
