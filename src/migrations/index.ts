import * as migration_20261204_205918_initial from './20261204_205918_initial';
import * as migration_20261205_005848_intro_splash from './20261205_005848_intro_splash';
import * as migration_20261205_024747_hero_layered_video from './20261205_024747_hero_layered_video';
import * as migration_20261205_214132_home_screens from './20261205_214132_home_screens';
import * as migration_20261206_000546_scene_image from './20261206_000546_scene_image';
import * as migration_20261208_221741_site_palette from './20261208_221741_site_palette';
import * as migration_20261209_000949_home_listen_zodiac from './20261209_000949_home_listen_zodiac';
import * as migration_20261209_003500_copy_refresh from './20261209_003500_copy_refresh';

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
    name: '20261205_214132_home_screens',
  },
  {
    up: migration_20261206_000546_scene_image.up,
    down: migration_20261206_000546_scene_image.down,
    name: '20261206_000546_scene_image',
  },
  {
    up: migration_20261208_221741_site_palette.up,
    down: migration_20261208_221741_site_palette.down,
    name: '20261208_221741_site_palette',
  },
  {
    up: migration_20261209_000949_home_listen_zodiac.up,
    down: migration_20261209_000949_home_listen_zodiac.down,
    name: '20261209_000949_home_listen_zodiac'
  },
  {
    up: migration_20261209_003500_copy_refresh.up,
    down: migration_20261209_003500_copy_refresh.down,
    name: '20261209_003500_copy_refresh',
  },
];
