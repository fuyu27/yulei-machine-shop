// Photos shown inside the picture frames on the walls.
// Each frame is identified by its center on the wall, in meters:
//   left wall (about me): [z, y], measured along the wall and up from the ground
//   back wall (robots):   [x, y]
// Images live in public/images/frames/ (small JPEGs, about 420 px on the long
// side, so the room doesn't download full-size photos). Each photo is cropped
// to fill its frame.
//
// Left wall frames without a photo here are hidden; the left wall photos are
// then re-hung in the rows of LEFT_WALL_LAYOUT below (so `at` for the left
// wall is only how a photo finds its frame in the original model).

const FRAME_PHOTOS = {
  left: [
    { at: [0.762, 1.423], src: '/images/frames/lab_couch.jpg' },
    { at: [1.067, 1.651], src: '/images/frames/headshot_2025.jpg' },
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

// How the left wall photos are hung: rows of photos (by src, left to right as
// seen from inside the room), each row centered on centerZ along the wall at
// height y (meters), with about `gap` meters between neighbouring frames.
// `jitter` (meters) nudges each frame up/down and spacing a little so the
// wall looks hung by hand rather than ruler-straight.
export const LEFT_WALL_LAYOUT = {
  centerZ: 1.6,
  gap: 0.07,
  jitter: 0.04,
  rows: [
    {
      y: 2.05,
      photos: [
        '/images/frames/gross_fish.jpg',
        '/images/frames/headshot_2025.jpg',
        '/images/frames/lab_couch.jpg',
        '/images/frames/ar_desk.jpg',
        '/images/frames/with_friends_zine_1.jpg',
        '/images/frames/robotics_department_hosting.jpg',
        '/images/frames/fish_bowl.jpg',
      ],
    },
    {
      y: 1.72,
      photos: [
        '/images/frames/with_friends_zine_2.jpg',
        '/images/frames/winnie_yao.jpg',
        '/images/frames/with_friends_essay.jpg',
        '/images/frames/food.jpg',
        '/images/frames/pied_piper.jpg',
        '/images/frames/lab_peace_sign.jpg',
        '/images/frames/goofy_ar.jpg',
      ],
    },
  ],
};

export default FRAME_PHOTOS;
