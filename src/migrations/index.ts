import * as migration_20261204_205918_initial from './20261204_205918_initial';
import * as migration_20261205_005848_intro_splash from './20261205_005848_intro_splash';
import * as migration_20261205_024747_hero_layered_video from './20261205_024747_hero_layered_video';
import * as migration_20261205_214132_home_screens from './20261205_214132_home_screens';

export const migrations = [
  {
    up: migration_20261204_205918_initial.up,
    down: migration_20261204_205918_initial.down,
    name: '20261204_205918_initial',
  },
  {
    up: migration_20261205_005848_intro_splash.up,
    down: migration_20261205_005848_intro_splash.down,
    name: '20261205_005848_intro_splash',
  },
  {
    up: migration_20261205_024747_hero_layered_video.up,
    down: migration_20261205_024747_hero_layered_video.down,
    name: '20261205_024747_hero_layered_video',
  },
  {
    up: migration_20261205_214132_home_screens.up,
    down: migration_20261205_214132_home_screens.down,
    name: '20261205_214132_home_screens'
  },
];
