// Photos shown inside the picture frames on the walls.
// Each frame is identified by its center on the wall, in meters:
//   left wall (about me): [z, y], measured along the wall and up from the ground
//   back wall (robots):   [x, y]
// Images live in public/images/frames/ (small JPEGs, about 420 px on the long
// side, so the room doesn't download full-size photos). Each photo is cropped
// to fill its frame.
//
// Left wall frames without a photo here are hidden; the left wall photos are
// then re-hung at the spots in LEFT_WALL_LAYOUT below (so `at` for the left
// wall is only how a photo finds its frame in the original model).

const FRAME_PHOTOS = {
  left: [
    { at: [0.762, 1.423], src: '/images/frames/lab_couch.jpg' },
    { at: [1.067, 1.651], src: '/images/frames/new_bio.jpg' },
    { at: [1.207, 1.321], src: '/images/frames/with_friends_zine_1.jpg' },
    { at: [1.016, 1.372], src: '/images/frames/winnie_yao.jpg' },
    { at: [1.905, 1.727], src: '/images/frames/food.jpg' },
    { at: [2.045, 1.397], src: '/images/frames/with_friends_zine_2.jpg' },
    { at: [1.855, 1.448], src: '/images/frames/lab_peace_sign.jpg' },
    { at: [1.651, 2.007], src: '/images/frames/with_friends_essay.jpg' },
    { at: [1.347, 1.778], src: '/images/frames/ar_desk.jpg' },
    { at: [1.207, 2.108], src: '/images/frames/goofy_ar.jpg' },
    { at: [1.397, 2.057], src: '/images/frames/robotics_department_hosting.jpg' },
    { at: [1.283, 1.511], src: '/images/frames/gross_fish.jpg' },
    { at: [2.121, 1.588], src: '/images/frames/fish_bowl.jpg' },
    { at: [1.131, 1.918], src: '/images/frames/pied_piper.jpg' },
  ],
  back: [
    { at: [2.458, 1.347], src: '/images/frames/hsr.jpg' },
    { at: [2.686, 1.651], src: '/images/frames/frc_demo.jpg' },
    { at: [2.356, 1.791], src: '/images/frames/frc_2021_bot.jpg' },
    { at: [2.407, 1.601], src: '/images/frames/grocery_getter_real.jpg' },
    { at: [2.687, 1.448], src: '/images/frames/frc_prototype_testing.jpg' },
    { at: [2.547, 1.867], src: '/images/frames/first_ever_robot.jpg' },
  ],
};

// Where the left wall photos hang: [z, y] of each frame's center (meters; z
// grows to the left as seen from inside the room, y up from the ground).
// Spread over the whole wall from the lamp to the record, at uneven heights
// so it looks hung by hand, reaching lower at the open end past the shelf.
// Frames are 0.13 - 0.2 m wide and 0.1 - 0.25 m tall.
export const LEFT_WALL_LAYOUT = {
  '/images/frames/fish_bowl.jpg': [2.67, 1.86],
  '/images/frames/robotics_department_hosting.jpg': [2.64, 1.56],
  '/images/frames/with_friends_essay.jpg': [2.65, 1.29],
  '/images/frames/new_bio.jpg': [2.39, 1.98],
  '/images/frames/with_friends_zine_1.jpg': [2.36, 1.73],
  '/images/frames/food.jpg': [2.32, 1.46],
  '/images/frames/lab_couch.jpg': [2.07, 1.87],
  '/images/frames/gross_fish.jpg': [2.05, 1.61],
  '/images/frames/ar_desk.jpg': [1.77, 2.0],
  '/images/frames/goofy_ar.jpg': [1.8, 1.73],
  '/images/frames/pied_piper.jpg': [1.48, 2.05],
  '/images/frames/lab_peace_sign.jpg': [1.46, 1.75],
  '/images/frames/winnie_yao.jpg': [1.12, 1.91],
  '/images/frames/with_friends_zine_2.jpg': [1.17, 1.65],
};

export default FRAME_PHOTOS;
