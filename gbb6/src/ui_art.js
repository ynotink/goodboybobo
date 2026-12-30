// Every non-board asset B6 ships, with the largest size it is ever drawn at (longest side, device pixels on the
// widest iPhone at 3x). 0 = shown at or above its own size, kept as is. A screen may only use what is listed here
// (the asset tool ships nothing else, and A() reports any unlisted path in the diagnostics log).
const R = 'bovo11/rd/';
const nums = (dir, names) => names.map((n) => [dir + n + '.webp', 0]);
const W = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'K', 'colon', 'comma', 'plus', 'slash', 'x'];
export const UI_ART = [
  // Home
  [R + 'lite/phone3/v3/Home_01_Background.webp', 0], [R + 'lite/phone3/v3/Home_01_Base.webp', 0], [R + 'lite/phone2/v3/Home_02_Logo_trim.webp', 0],
  [R + 'phone3/map3/controls/Play.webp', 900], [R + 'lite/v3/anim/home_v2_poster.webp', 0], [R + 'lite/v3/anim/home_v2_loop.mp4', 0],
  // shared bars
  [R + 'phone3/bars/top_bar.webp', 0], [R + 'phone2/bars/tab_shop.webp', 0], [R + 'phone2/bars/tab_toyBox.webp', 0], [R + 'phone2/bars/tab_home.webp', 0],
  [R + 'phone2/bars/tab_friends.webp', 0], [R + 'bars/tab_map.webp', 0], [R + 'phone3/bars/tab_none.webp', 0],
  // painted numbers
  ...nums(R + 'v3/num/white_', ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'K', 'colon', 'comma', 'plus']),
  ...nums(R + 'game/gb2/numbers/white_', W), ...nums(R + 'game/gb2/numbers/yellow_', ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'colon']),
  // gameplay HUD
  [R + 'phone2/game/arch_backyard.webp', 1320], [R + 'phone2/game/Rambo_Happy.webp', 0], [R + 'phone2/game/goals.webp', 0],
  [R + 'phone2/game/moves_panel_bolt_free.webp', 0], [R + 'game/gb2/shared/word_MOVES.webp', 0], [R + 'phone2/game/05_Gameplay_Pause_Button.webp', 0],
  [R + 'phone2/game/booster_base_adaptive.webp', 0], [R + 'phone2/game/booster_count_badge.webp', 0],
  ...['paw_tap', 'free_swap', 'bomb', 'shuffle'].map((s) => [R + 'phone2/game/booster_symbol_' + s + '.webp', 0]),
  // pop-up cards (one complete approved picture each)
  ...['01_Ready', '02_Paused_Music_ON_Sound_ON', '03_Paused_Music_OFF_Sound_ON', '04_Paused_Music_ON_Sound_OFF', '05_Paused_Music_OFF_Sound_OFF',
    '06_Level_Clear_0_Stars', '07_Level_Clear_1_Star', '08_Level_Clear_2_Stars', '09_Level_Clear_3_Stars', '10_Out_of_Moves', '11_No_Lives_Left',
    '12_Get_a_Booster_Paw_Taps', '13_Get_a_Booster_Free_Swaps', '14_Get_a_Booster_Bombs', '15_Get_a_Booster_Shuffles', '16_So_Close', '17_Need_More_Bones'].map((f) => [R + 'pop3/' + f + '.webp', 1160]),
  // font
  ['a/lilita-one-latin-400-normal.woff2', 0],
];
// board and goal art: the largest use is a goal icon on a pop-up card (~250 px) or a 2x2 object (~290 px)
export const BOARD_PX = 320;
// sounds and music
export const SFX_IDS = ['soft_rubber', 'swap_valid', 'swap_invalid', 'match_generic', 'special_create', 'line_comet', 'bomb_blast', 'flyer_travel', 'flyer_impact',
  'rainbow_activate', 'special_combo', 'combo_4', 'combo_6', 'leash_release', 'goal_complete', 'victory_star', 'victory_start', 'victory_finale', 'low_moves',
  'level_fail', 'toy_red_ball', 'toy_blue_rope', 'toy_green_tennis', 'toy_gold_paw', 'toy_purple_bone', 'toy_ice', 'toy_crate', 'toy_dirt', 'toy_treat_blocker',
  'gift_claim', 'purchase_confirm', 'rambo_bark', 'rambo_double'];
export const SONGS = ['Theme', 'Backyard_Groove', 'Things_to_Do', 'On_My_Mind', 'Breezy_Love', 'Groove', 'Rainy_Day_Love', 'Groove_2', 'Find_a_Way', 'Love_on_the_Way', 'Always_with_You'];
