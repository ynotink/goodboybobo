// Every non-board asset B6 ships, with the largest size it is ever drawn at (longest side, device pixels on the
// widest iPhone at 3x). 0 = shown at or above its own size, kept as is. A screen may only use what is listed here
// (the asset tool ships nothing else, and A() reports any unlisted path in the diagnostics log).
const R = 'bovo11/rd/';
const nums = (dir, names) => names.map((n) => [dir + n + '.webp', 0]);
const W = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'K', 'colon', 'comma', 'plus', 'slash', 'x'];
const A26 = 'art26/';
const NUMS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'K', 'colon', 'comma', 'plus', 'slash', 'x'];
export const UI_ART = [
  // shared top bar and tab bar (Premium UI, Dec 31): individual components, live numbers and labels
  ...['curved_header_panel', 1360, 'resource_pill_empty', 1080, 'heart_icon', 140, 'bone_icon', 150, 'plus_button', 130, 'settings_button', 210]
    .reduce((o, v, i, a) => (i % 2 ? o : [...o, [A26 + 'shared/top_hud/' + v + '.png', a[i + 1]]]), []),
  ...['navigation_base', 1360, 'selected_tab_tile', 280, 'shop_icon', 240, 'toy_box_icon', 240, 'home_icon', 240, 'friends_icon', 240, 'map_icon', 240]
    .reduce((o, v, i, a) => (i % 2 ? o : [...o, [A26 + 'shared/nav/' + v + '.png', a[i + 1]]]), []),
  [A26 + 'shared/fonts/BoboBubble-Review2.woff', 0],
  // painted numbers (one set for the whole game: top bar, gameplay, cards, prices)
  ...NUMS.map((n) => [A26 + 'shared/numbers/white_' + n + '.png', 220]),
  ...['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'colon'].map((n) => [A26 + 'shared/numbers/yellow_' + n + '.png', 220]),
  [A26 + 'shared/numbers/Bobo_White_Painted_Dollar_Sign.png', 220],
  // Home: approved tall still, Home Animation V2, premium logo and Play
  [A26 + 'home/Home_01_Background.png', 2870], [A26 + 'home/Good_Boy_Bobo_Premium_Logo.png', 1090], [A26 + 'home/Good_Boy_Bobo_Premium_Play_Button.png', 910],
  [R + 'lite/v3/anim/home_v2_poster.webp', 0], [R + 'lite/v3/anim/home_v2_loop.mp4', 0],
  // Shop (native approved art; prices live)
  [A26 + 'shop/shop_background.png', 0], [A26 + 'shop/shop_title.png', 960], [A26 + 'shop/starter_pack_card_price_blank.png', 0],
  [A26 + 'shop/bones_1200_card_price_blank.png', 0], [A26 + 'shop/bones_2500_card_price_blank.png', 0], [A26 + 'shop/more_offers_divider.png', 0],
  // Friends (simplified, Dec 31)
  [A26 + 'friends/GBB_Friends_Clubhouse_Clean_Background_Approved.png', 0], [A26 + 'friends/GBB_Friends_Title_Approved.png', 870],
  [A26 + 'friends/GBB_Friends_Paw_Crest_Assembled_Approved.png', 0], [A26 + 'friends/GBB_Friends_Invite_Friends_Button_Approved.png', 1080],
  // gameplay HUD
  [R + 'phone2/game/arch_backyard.webp', 1320], [R + 'phone2/game/Rambo_Happy.webp', 0], [R + 'phone2/game/goals.webp', 0],
  [R + 'phone2/game/moves_panel_bolt_free.webp', 0], [R + 'game/gb2/shared/word_MOVES.webp', 0], [R + 'phone2/game/05_Gameplay_Pause_Button.webp', 0],
  [R + 'phone2/game/booster_base_adaptive.webp', 0], [R + 'phone2/game/booster_count_badge.webp', 0],
  ...['paw_tap', 'free_swap', 'bomb', 'shuffle'].map((s) => [R + 'phone2/game/booster_symbol_' + s + '.webp', 0]),
  // pop-up cards (one complete approved picture each)
  ...['01_Ready', '02_Paused_Music_ON_Sound_ON', '03_Paused_Music_OFF_Sound_ON', '04_Paused_Music_ON_Sound_OFF', '05_Paused_Music_OFF_Sound_OFF',
    '06_Level_Clear_0_Stars', '07_Level_Clear_1_Star', '08_Level_Clear_2_Stars', '09_Level_Clear_3_Stars', '10_Out_of_Moves', '11_No_Lives_Left',
    '12_Get_a_Booster_Paw_Taps', '13_Get_a_Booster_Free_Swaps', '14_Get_a_Booster_Bombs', '15_Get_a_Booster_Shuffles', '16_So_Close', '17_Need_More_Bones'].map((f) => [R + 'pop3/' + f + '.webp', 0]),
  // board count labels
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
