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
  ...['heart_icon', 140, 'bone_icon', 150, 'plus_button', 130, 'settings_button', 210]
    .reduce((o, v, i, a) => (i % 2 ? o : [...o, [A26 + 'shared/top_hud/' + v + '.png', a[i + 1]]]), []),
  ...['selected_tab_tile', 280, 'shop_icon', 240, 'toy_box_icon', 240, 'home_icon', 240, 'friends_icon', 240, 'map_icon', 240]
    .reduce((o, v, i, a) => (i % 2 ? o : [...o, [A26 + 'shared/nav/' + v + '.png', a[i + 1]]]), []),
  [A26 + 'shared/premium_v2/header_shell.png', 1360], [A26 + 'shared/premium_v2/resource_capsule.png', 1080], [A26 + 'shared/premium_v2/navigation_dock.png', 1360],
  [A26 + 'shared/fonts/BoboBubble-Review2.woff', 0],
  // painted numbers (one set for the whole game: top bar, gameplay, cards, prices)
  ...NUMS.map((n) => [A26 + 'shared/numbers/white_' + n + '.png', 220]),
  ...['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'colon'].map((n) => [A26 + 'shared/numbers/yellow_' + n + '.png', 220]),
  [A26 + 'shared/numbers/Bobo_White_Painted_Dollar_Sign.png', 220],
  // Home: approved tall still, Home Animation V2, premium logo and Play
  [A26 + 'home/Home_01_Background.png', 2870], [A26 + 'home/Good_Boy_Bobo_Premium_Logo.png', 1090], [A26 + 'home/Good_Boy_Bobo_Premium_Play_Button.png', 910],
  [R + 'v3/anim/home_v2_poster.webp', 0], [R + 'v3/anim/home_v2_loop.mp4', 0], // full-quality Home V2 (1260 x 2240 video, 1620 x 2880 poster), copied without re-encoding
  // Shop (native approved art; prices live)
  [A26 + 'shop/shop_background.png', 0], [A26 + 'shop/shop_title.png', 960], [A26 + 'shop/starter_pack_card_price_blank.png', 0],
  [A26 + 'shop/bones_600_card_price_blank.png', 0], [A26 + 'shop/bones_1300_card_price_blank.png', 0], [A26 + 'shop/more_offers_divider.png', 0],
  // Shop catalog (ChatGPT full-shop pack, Dec 31): 13 price-blank cards, section header, deal badge, Restore Purchases
  ...['weekly_deal', 'daily_deal', 'good_boy_bundle', 'best_friend_bundle', 'top_dog_bundle'].map((n) => [A26 + 'shop/catalog/' + n + '_card_price_blank.png', 0]),
  ...['bones_100', 'bones_330', 'bones_2800', 'bones_7500', 'booster_paw_tap', 'booster_free_swap', 'booster_bomb', 'booster_shuffle'].map((n) => [A26 + 'shop/catalog/' + n + '_card_price_blank.png', 0]),
  [A26 + 'shop/catalog/section_header_blank.png', 1250], [A26 + 'shop/catalog/countdown_badge.png', 0], [A26 + 'shop/catalog/restore_purchases_button_blank.png', 0],
  // Daily Gift (ChatGPT pack, Dec 31) and Player Profile (ChatGPT pack, Dec 31); red close X shared by both
  [A26 + 'daily/daily_gift_frame.png', 0], ...['available', 'claimed', 'future'].map((n) => [A26 + 'daily/reward_tile_' + n + '.png', 0]),
  [A26 + 'daily/claimed_check.png', 0], [A26 + 'daily/collect_button_blank.png', 0], [A26 + 'daily/day7_bonus.png', 0], [A26 + 'daily/reward_bone_icon.png', 0],
  [A26 + 'account/account_frame.png', 0], [A26 + 'account/profile_icon.png', 0], [A26 + 'account/saved_icon.png', 0], [A26 + 'account/spinner.png', 0],
  [A26 + 'account/button_red.png', 0], [A26 + 'account/button_blue.png', 0], [A26 + 'account/button_green_blank.png', 0], [A26 + 'shared/ui/close_red.png', 0],
  // Friends (simplified, Dec 31)
  [A26 + 'friends/GBB_Friends_Clubhouse_Clean_Background_Approved.png', 0], [A26 + 'friends/GBB_Friends_Title_Approved.png', 870],
  [A26 + 'friends/GBB_Friends_Paw_Crest_Assembled_Approved.png', 0], [A26 + 'friends/GBB_Friends_Invite_Friends_Button_Approved.png', 1080],
  // Settings (final static scene + painted labels + approved controls)
  [A26 + 'settings/GBB_Settings_Final_Static_Scene_Approved.png', 0],
  ...['Music', 'Sound_Effects', 'Vibration', 'Notifications', 'Player_Profile', 'Save_Progress', 'Language', 'Help_Support', 'Privacy_Terms', 'Connect', 'English'].map((n) => [A26 + 'settings/labels/GBB_Settings_Label_' + n + '_Approved.png', 0]),
  ...['Music', 'Sound_Effects', 'Vibration', 'Notifications', 'Player_Profile', 'Save_Progress', 'Language', 'Help_Support', 'Privacy_Terms'].map((n) => [A26 + 'settings/controls/GBB_Settings_Icon_' + n + '_Approved.png', 220]),
  [A26 + 'settings/controls/GBB_Settings_Toggle_On_Approved.png', 330], [A26 + 'settings/controls/GBB_Settings_Toggle_Off_Approved.png', 330],
  [A26 + 'settings/controls/GBB_Settings_Navigation_Arrow_Approved.png', 90], [A26 + 'settings/controls/GBB_Settings_Paw_Medallion_Approved.png', 200], [A26 + 'settings/controls/GBB_Settings_Connect_Button_Approved.png', 520],
  // Map: approved V2 weather paintings, Dec 31 UI components, existing painted lettering, 50 chapter islands
  ...['Day', 'Fall', 'Rain', 'Snow', 'Night'].map((n) => [A26 + 'map/weather/Map_' + n + '_Locked.png', 0]),
  // Dawn and Sunset: RC9 Final Sky versions (owner choice Dec 31), full-resolution 941 x 2039 renders
  [R + 'map3/bglocked/Map_Dawn_Final_Locked.webp', 0], [R + 'map3/bglocked/Map_Sunset_Final_Locked.webp', 0],
  [A26 + 'map/ui/GBB_Map_Level_Plaque_Blank_Approved.png', 500], [A26 + 'map/ui/GBB_Map_Back_Button_Approved.png', 150],
  [A26 + 'map/ui/GBB_Map_Chapter_Arrow_Left_Approved.png', 160], [A26 + 'map/ui/GBB_Map_Chapter_Arrow_Right_Approved.png', 160],
  ...["U_letter_A.png", "U_letter_B.png", "U_letter_C.png", "U_letter_D.png", "U_letter_F.png", "U_letter_G.png", "U_letter_H.png", "U_letter_I.png", "U_letter_L.png", "U_letter_M.png", "U_letter_N.png", "U_letter_O.png", "U_letter_P.png", "U_letter_R.png", "U_letter_S.png", "U_letter_T.png", "U_letter_V.png", "U_letter_W.png", "digit_0.png", "digit_1.png", "digit_2.png", "digit_3.png", "digit_4.png", "digit_5.png", "digit_6.png", "digit_7.png", "digit_8.png", "digit_9.png", "letter_a.png", "letter_apostrophe.png", "letter_b.png", "letter_c.png", "letter_d.png", "letter_e.png", "letter_f.png", "letter_g.png", "letter_h.png", "letter_i.png", "letter_k.png", "letter_l.png", "letter_m.png", "letter_n.png", "letter_o.png", "letter_p.png", "letter_r.png", "letter_s.png", "letter_t.png", "letter_u.png", "letter_v.png", "letter_w.png", "letter_x.png", "letter_y.png", "letter_z.png"].map((f) => [A26 + 'map/lettering/' + f, 160]),
  ...["01r.webp", "02r.webp", "03r.webp", "04.webp", "05.webp", "06.webp", "07.webp", "08.webp", "09.webp", "10.webp", "11.webp", "12.webp", "13.webp", "14.webp", "15.webp", "16.webp", "17.webp", "18.webp", "19.webp", "20.webp", "21.webp", "22.webp", "23.webp", "24.webp", "25.webp", "26.webp", "27.webp", "28.webp", "29.webp", "30.webp", "31.webp", "32.webp", "33.webp", "34.webp", "35.webp", "36.webp", "37.webp", "38.webp", "39.webp", "40.webp", "41.webp", "42.webp", "43.webp", "44.webp", "45.webp", "46.webp", "47.webp", "48.webp", "49.webp", "50.webp"].map((f) => [R + 'lite/phone2/map3/plateaus50/' + f, 1000]),
  // Toy Box (approved kit + Rambo Option C plate and paw overlap; phone fit check pending)
  [A26 + 'toybox/rambo_c/GBB_Toy_Box_Rambo_C_Background_Plate_Approved.png', 0], [A26 + 'toybox/rambo_c/GBB_Toy_Box_Rambo_C_Paw_Overlap_Corrected.png', 0],
  ...['Title', 'Chapter_Selector_Base', 'Chapter_Backyard_Label', 'Chapter_Arrow_left', 'Chapter_Arrow_right', 'Carousel_Pedestal', 'Carousel_Top_Housing',
    'Carousel_Side_Yellow', 'Carousel_Side_Blue', 'Carousel_Panel', 'Collected_Label', 'Tennis_Ball_Label', 'Indicator_Base', 'Indicator_Active', 'Indicator_Inactive',
    'Arrow_left', 'Arrow_right', 'Tennis_Ball_Toy', 'Blue_Rope_Toy', 'Rubber_Duck_Toy'].map((n) => [A26 + 'toybox/GBB_Toy_Box_' + n + '_Approved.png', 0]),
  ...['chew_ring', 'frisbee', 'chew_bone', 'rubber_ball', 'squeaky_bone', 'leash'].map((n) => [R + 'phone2/toy3/toys/' + n + '.webp', 560]),
  // start-up: Good Boy Bobo Studios card + loading screen (approved Dec 31); logo reuses the premium game logo
  ...['studio_card_background', 'loading_background'].map((n) => [A26 + 'loading/' + n + '.png', 0]),
  [A26 + 'loading/studio_logo.png', 0], [A26 + 'loading/loading_bar_track.png', 0], [A26 + 'loading/loading_bar_fill_left.png', 0],
  [A26 + 'loading/loading_bar_fill_middle.png', 0], [A26 + 'loading/loading_bar_fill_right.png', 0], [A26 + 'loading/loading_bar_tip.png', 0], [A26 + 'loading/loading_word.png', 0],
  // gameplay HUD
  [R + 'phone2/game/arch_backyard.webp', 1320], [R + 'phone2/game/Rambo_Happy.webp', 0], [R + 'phone2/game/goals.webp', 0],
  [R + 'phone2/game/moves_panel_bolt_free.webp', 0], [R + 'game/gb2/shared/word_MOVES.webp', 0], [R + 'phone2/game/05_Gameplay_Pause_Button.webp', 0],
  [R + 'phone2/game/booster_base_adaptive.webp', 0], [R + 'phone2/game/booster_count_badge.webp', 0],
  ...['paw_tap', 'free_swap', 'bomb', 'shuffle'].map((s) => [R + 'phone2/game/booster_symbol_' + s + '.webp', 0]),
  // Option B Ready and Level Clear (independent approved layers) + painted words + navy Moves digits
  [A26 + 'popups/ready/ready_modal_frame.png', 1150], [A26 + 'popups/ready/rambo_ready_approved.png', 700], [A26 + 'popups/ready/ready_moves_pill.png', 0],
  [A26 + 'popups/ready/ready_play_button_approved.png', 0], [A26 + 'popups/ready/ready_back_button_approved.png', 0],
  [A26 + 'popups/clear/level_clear_frame.png', 1150], [A26 + 'popups/clear/level_clear_rambo_approved.png', 0], [A26 + 'popups/clear/level_clear_lettering.png', 900],
  ...['left', 'center', 'right'].flatMap((n) => ['gold', 'empty'].map((g) => [A26 + 'popups/clear/star_' + n + '_' + g + '.png', 0])),
  [A26 + 'popups/clear/bone_icon_approved.png', 0], [A26 + 'popups/clear/continue_button_approved.png', 0],
  [A26 + 'popups/type/word_Level.png', 0], [A26 + 'popups/type/word_bones.png', 0],
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [R + 'set3/numbers/navy_' + n + '.webp', 0]),
  // pop-up cards (one complete approved picture each)
  ...['02_Paused_Music_ON_Sound_ON', '03_Paused_Music_OFF_Sound_ON', '04_Paused_Music_ON_Sound_OFF', '05_Paused_Music_OFF_Sound_OFF',
    '10_Out_of_Moves', '11_No_Lives_Left',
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
