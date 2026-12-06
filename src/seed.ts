export type User = { id: string; handle: string; name: string; bio: string; interest: string; avatar: string; private?: boolean }
export type Media = { src: string; alt: string; kind: 'image' | 'video'; poster?: string; blob?: boolean }
export type Post = { id: string; author: string; caption: string; tags: string[]; media: Media[]; time: number; place?: string }
export type Comment = { id: string; author: string; text: string }
export type Message = { id: string; from: string; to: string; text: string; time: number }
export type Notice = { id: string; from: string; to: string; type: 'like' | 'comment' | 'follow' | 'request'; post?: string; time: number }

const people = [
  ['june', 'junepaper', 'June Park', 'Packaging designer. Collector of good paper and small joys.', 'Design'],
  ['milo', 'miloafterdark', 'Milo Reyes', 'Always taking the long way home. Usually with a camera.', 'Street photography'],
  ['nia', 'niaglow', 'Nia Avery', 'Color stories, glossy lids, and shoots with friends.', 'Beauty'],
  ['theo', 'slowbrewtheo', 'Theo Lin', 'Pulling shots and ranking the window seats.', 'Coffee'],
  ['suki', 'sukisunday', 'Suki Mori', 'Taking photos of the things my cats knock over.', 'Cats'],
  ['arden', 'ardenoutside', 'Arden Cole', 'Out the door before the group chat wakes up.', 'Hiking'],
  ['elle', 'elledrafts', 'Elle Laurent', 'A working archive of type, paper, and prototypes.', 'Design'],
  ['remy', 'remyonfilm', 'Remy Soto', 'One roll at a time, mostly around the neighborhood.', 'Film'],
  ['ivy', 'ivynotes', 'Ivy Bell', 'Flowers from the corner store and little weekend rituals.', 'Lifestyle'],
  ['sol', 'solselects', 'Sol Rivera', 'A quiet corner for the people I know.', 'Personal'],
]
export const users: User[] = people.map(([id, handle, name, bio, interest], index) => ({
  id, handle, name, bio, interest, avatar: 'media/avatar-' + (index + 1) + '.webp', private: id === 'sol',
}))
export const demoIds = ['june', 'milo', 'nia']
export const seedFollows: Record<string, string[]> = {
  june: ['milo', 'nia', 'theo', 'suki', 'arden', 'elle', 'remy'],
  milo: ['june', 'nia', 'theo', 'arden', 'remy', 'ivy'],
  nia: ['june', 'milo', 'suki', 'elle', 'ivy'],
  theo: ['milo', 'suki'], suki: ['june', 'ivy'], arden: ['milo', 'remy'], elle: ['june', 'nia'],
  remy: ['milo', 'theo'], ivy: ['suki', 'elle'], sol: ['june'],
}
export const photos: Media[] = [
  'Pedestrian crossing a wet city street past warmly lit storefronts',
  'Latte with leaf-shaped foam art in a black cup and saucer',
  'Snowy mountain peaks reflected in a turquoise alpine lake',
  'Ginger tabby sitting upright beside a window',
  'Smiling person massaging foaming cleanser onto their face',
  'Website layout sketches in a spiral notebook beside a phone and pen',
  'New York skyline with the Empire State Building under scattered clouds',
  'Close-up of tightly gathered pink ranunculus flowers',
  'Golden sunlight filtering through a dense forest',
  'Steamed milk pouring into a cup to make latte art',
  'Close-up of a cat lounging with its eyes closed',
  'Pink lipstick and an open makeup compact on a light background',
  'Stacks of folders and loose papers on a studio desk',
  'Traffic along a divided city highway beneath an orange sunset',
  'A snowy mountain ridge under a slate-gray sky',
  'Hands tending a plant in a terracotta pot',
  'Warmly lit café counter with a glass pastry case',
  'Striped tabby asleep with its head on its front paw',
  'Pink and red lip colors arranged on a blue surface',
  'Looking straight up between four dark high-rise buildings',
  'A hiker overlooking green mountain slopes under a bright blue sky',
  'Pink blossoms scattered among dark green leaves',
  'City skyscrapers reflected in still water beneath a blue-gray sky',
  'Out-of-focus circles of pink, blue, and yellow light',
].map((alt, i) => ({ kind: 'image', src: 'media/photo-' + (i + 1) + '.webp', alt }))
export const videos: Media[] = [
  { kind: 'video', src: 'media/city.mp4', poster: photos[0].src, alt: 'A slow push into a rain-slick city intersection' },
  { kind: 'video', src: 'media/coffee.mp4', poster: photos[9].src, alt: 'A slow zoom on milk being poured into a latte' },
  { kind: 'video', src: 'media/trail.mp4', poster: photos[8].src, alt: 'A slow push into sunlit trees' },
]
const entries: [string, string, string[], number[], string?, number?][] = [
  ['milo', 'Took the long way home. The city was still glowing.', ['afterdark', 'streetphotography'], [0, 6, 13], 'Lower East Side'],
  ['theo', 'Saving you the good seat by the window.', ['slowmornings', 'coffee'], [1, 9], 'Chinatown'],
  ['arden', 'Worth the last uphill mile.', ['outside', 'weekendwalks'], [2, 14], 'The Catskills'],
  ['suki', 'She pays no rent and frankly she knows it.', ['cats', 'sundays'], [3]],
  ['nia', 'Testing a cleanser in the best window light.', ['beauty', 'glow'], [4, 11], 'Brooklyn'],
  ['june', 'Paper samples that somehow became a whole afternoon.', ['studiolife', 'design'], [5, 12], 'Jersey City'],
  ['remy', 'The walk from the station, frame by frame.', ['film', 'streetphotography'], [6, 19]],
  ['ivy', 'Corner-store flowers are doing all the heavy lifting.', ['sundays', 'flowers'], [7]],
  ['arden', 'Left before sunrise and came home with muddy shoes.', ['outside', 'weekendwalks'], [8], undefined, 2],
  ['theo', 'The first pour is always the quietest.', ['coffee', 'slowmornings'], [9], undefined, 1],
  ['suki', 'Doing important work in the sunbeam.', ['cats'], [10]],
  ['nia', 'Everything we pulled for the shoot this morning.', ['beauty', 'studiolife'], [11, 18]],
  ['elle', 'Three layouts in and the first one still wins.', ['design', 'studiolife'], [12]],
  ['milo', 'One last frame before the train.', ['afterdark', 'streetphotography'], [13], undefined, 0],
  ['arden', 'An afternoon with absolutely no signal.', ['outside'], [14]],
  ['ivy', 'Turning my apartment into a greenhouse, one leaf at a time.', ['sundays', 'plants'], [15]],
  ['theo', 'Ordered a second pastry in the name of research.', ['coffee'], [16]],
  ['suki', 'She heard the treat bag from two rooms away.', ['cats'], [17]],
  ['nia', 'The color test made it out of the group chat.', ['beauty', 'color'], [18]],
  ['remy', 'Looking up more often lately.', ['film', 'streetphotography'], [19, 22]],
  ['june', 'Five minutes outside turned into the whole evening.', ['weekendwalks', 'outside'], [20]],
  ['elle', 'A little color study from the weekend.', ['design', 'color'], [21]],
  ['remy', 'That hour when every window looks like a movie.', ['afterdark', 'film'], [22]],
  ['sol', 'Something small from a good week.', ['sundays'], [23]],
]
export const stories = [
  { id: 'milo-lights', author: 'milo', media: photos[13], caption: 'On my way home.', age: 0.5 },
  { id: 'nia-kit', author: 'nia', media: photos[11], caption: 'Before the crew gets here.', age: 1 },
  { id: 'theo-pour', author: 'theo', media: photos[9], caption: 'The usual?', age: 1.5 },
  { id: 'suki-nap', author: 'suki', media: photos[10], caption: 'Out of office.', age: 2 },
  { id: 'arden-ridge', author: 'arden', media: photos[2], caption: 'Cold hands, good view.', age: 3 },
  { id: 'elle-draft', author: 'elle', media: photos[12], caption: 'First proof.', age: 4 },
  { id: 'remy-walk', author: 'remy', media: photos[6], caption: 'A good block to get lost on.', age: 5 },
]
const threads = [
  ['june', 'milo', 'Did the last frame come out?', 'It did! I’ll send you the scan after dinner.'],
  ['june', 'nia', 'I’m saving that gloss shade for the next shoot.', 'Please do. It looks so good in daylight.'],
  ['june', 'elle', 'Can we trade paper swatches this weekend?', 'Yes! Bringing the whole little folder.'],
  ['milo', 'nia', 'Want to try the new café for the portrait shoot?', 'Yes, the window light there is unreal.'],
]
export function makeSeed(time: number) {
  const posts: Post[] = entries.map(([author, caption, tags, images, place, video], i) => ({
    id: 'p' + (i + 1), author, caption, tags, media: video === undefined ? images.map(index => photos[index]) : [videos[video]],
    time: time - (i + 1) * 3_600_000, place,
  }))
  const comments: Record<string, Comment[]> = {
    p1: [{ id: 'c1', author: 'remy', text: 'That reflection in the pavement.' }, { id: 'c2', author: 'milo', text: 'Waited for the light to change twice for it.' }],
    p2: [{ id: 'c3', author: 'june', text: 'Tell me you got a pastry too.' }, { id: 'c4', author: 'theo', text: 'You know me too well.' }],
    p4: [{ id: 'c5', author: 'nia', text: 'She’s the landlord.' }],
    p5: [{ id: 'c6', author: 'elle', text: 'That light is so soft. What time did you shoot?' }, { id: 'c7', author: 'nia', text: 'Right before lunch, somehow!' }],
    p6: [{ id: 'c8', author: 'elle', text: 'The texture on that second one!' }],
  }
  const likes = Object.fromEntries(posts.map((post, i) => [post.id, users.filter((user, u) => user.id !== post.author && (u + i) % 4 !== 0).map(user => user.id)]))
  likes.p1 = ['remy', 'arden', 'nia', 'suki', 'ivy', 'theo', 'elle']
  const messages: Message[] = threads.flatMap(([from, to, first, reply], i) => [
    { id: 'm' + i + 'a', from, to, text: first, time: time - (6 + i) * 3_600_000 },
    { id: 'm' + i + 'b', from: to, to: from, text: reply, time: time - (2 + i) * 3_600_000 },
  ])
  const notifications: Notice[] = [
    { id: 'n1', from: 'elle', to: 'june', type: 'comment', post: 'p6', time: time - 3_600_000 },
    { id: 'n2', from: 'milo', to: 'june', type: 'follow', time: time - 7_200_000 },
    { id: 'n3', from: 'nia', to: 'milo', type: 'like', post: 'p1', time: time - 3_600_000 },
    { id: 'n4', from: 'elle', to: 'nia', type: 'comment', post: 'p5', time: time - 7_200_000 },
  ]
  return { posts, comments, likes, messages, notifications }
}
