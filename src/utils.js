// src/utils.js
import { v4 as uuidv4 } from 'uuid';

export function makeId(prefix='id'){
  return `${prefix}-${uuidv4()}`;
}

export function nowIso(){
  return new Date().toISOString();
}

export function randomBool(percentTrue = 80){
  // Default: 80% success
  return Math.random()*100 < percentTrue;
}
