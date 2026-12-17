/**
 * @file
 * For the type checker alone (npm run types): the shields' methods that are in
 * their parts, each a file (modules/shields), added to ShieldsImpl's own as
 * Shields.sys.mjs is loaded.
 */

type ShieldsParts = (typeof import("chrome://mosaic/content/modules/shields/lists.sys.mjs"))["part"] &
  (typeof import("chrome://mosaic/content/modules/shields/updates.sys.mjs"))["part"] &
  (typeof import("chrome://mosaic/content/modules/shields/added-lists.sys.mjs"))["part"] &
  (typeof import("chrome://mosaic/content/modules/shields/scriptlets.sys.mjs"))["part"] &
  (typeof import("chrome://mosaic/content/modules/shields/my-filters.sys.mjs"))["part"] &
  (typeof import("chrome://mosaic/content/modules/shields/requests.sys.mjs"))["part"] &
  (typeof import("chrome://mosaic/content/modules/shields/uncloaking.sys.mjs"))["part"] &
  (typeof import("chrome://mosaic/content/modules/shields/pages.sys.mjs"))["part"] &
  (typeof import("chrome://mosaic/content/modules/shields/cosmetics.sys.mjs"))["part"];
