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
  'Rainy city street glowing under storefront lights',
  'A cup of coffee on a café table',
  'Mountain peaks above a still alpine lake',
  'A cat looking up with its paws tucked in',
  'Beauty portrait with soft, luminous makeup',
  'Design materials arranged on a desk',
  'City buildings seen from street level',
  'Flowers gathered in a loose bouquet',
  'Sunlight filtering through trees in a forest',
  'A coffee cup with an espresso and milk design',
  'A cat lounging in a pool of daylight',
  'Cosmetics and makeup tools laid out for a shoot',
  'Books and paper arranged on a studio table',
  'Streetlights and traffic on an evening city street',
  'An open view of a mountain ridge',
  'A plant catching light beside a window',
  'Still life of coffee and a pastry',
  'A close-up of a cat with bright eyes',
  'A beauty still life with colorful cosmetics',
  'Architectural details and windows across a city block',
  'A trail in the hills beneath a wide sky',
  'Flowers and stems in soft daylight',
  'A quiet city at dusk',
  'A quiet scene set aside for friends',
].map((alt, i) => ({ kind: 'image', src: 'media/photo-' + (i + 1) + '.webp', alt }))
export const videos: Media[] = [
  { kind: 'video', src: 'media/city.mp4', poster: photos[0].src, alt: 'A brief view of evening city lights' },
  { kind: 'video', src: 'media/coffee.mp4', poster: photos[9].src, alt: 'A short café moment' },
  { kind: 'video', src: 'media/trail.mp4', poster: photos[8].src, alt: 'A short view of a wooded landscape' },
]
const entries: [string, string, string[], number[], string?, number?][] = [
  ['milo', 'Took the long way home. The city was still glowing.', ['afterdark', 'streetphotography'], [0, 6, 13], 'Lower East Side'],
  ['theo', 'Saving you the good seat by the window.', ['slowmornings', 'coffee'], [1, 9], 'Chinatown'],
  ['arden', 'Worth the last uphill mile.', ['outside', 'weekendwalks'], [2, 14], 'The Catskills'],
  ['suki', 'She pays no rent and frankly she knows it.', ['cats', 'sundays'], [3]],
  ['nia', 'A little gloss and a lot of good window light.', ['beauty', 'glow'], [4, 11], 'Brooklyn'],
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
