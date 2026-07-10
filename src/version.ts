/**
 * Jediný zdroj pravdy pro verzi appky za běhu – čte se z package.json.
 * Release skript bumpuje package.json (a build.gradle), tohle se aktualizuje samo.
 */
import {version} from '../package.json';

export const APP_VERSION: string = version;
