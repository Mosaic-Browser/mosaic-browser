// @ts-check
/**
 * @file
 * The settings page, started, once every script before this one has loaded:
 * told of each change from then on, the address's section shown, and every
 * control drawn from the state.
 */

settings.onChanged(refresh);
showRoute();
clearReady();
refresh();
