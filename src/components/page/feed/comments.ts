export type FeedComment = {
  id: string
  author: string
  avatar?: string
  timestamp: string
  text: string
  textKm?: string
}

export const sampleCommentsByPost: Record<string, FeedComment[]> = {
  "feed-1": [
    {
      id: "comment-1",
      author: "Sokha Vanna",
      avatar: "/assets/vichea.webp",
      timestamp: "42m",
      text: "The morning air is so fresh there. Happy to see the community coming together!",
      textKm: "ខ្យល់ពេលព្រឹកនៅទីនោះបរិសុទ្ធណាស់។ រីករាយដែលឃើញសហគមន៍ជួបជុំគ្នា!",
    },
    {
      id: "comment-2",
      author: "Lina Chen",
      avatar: "/assets/ashxio.webp",
      timestamp: "18m",
      text: "What time does everyone meet? I would love to join.",
      textKm: "តើអ្នកទាំងអស់គ្នាជួបគ្នាម៉ោងប៉ុន្មាន? ខ្ញុំចង់ចូលរួមដែរ។",
    },
  ],
  "feed-3": [
    {
      id: "comment-3",
      author: "Dara",
      avatar: "/assets/dara.webp",
      timestamp: "34m",
      text: "The river breeze makes this walk even better at sunset.",
      textKm: "ខ្យល់មាត់ទន្លេធ្វើឲ្យការដើរលេងពេលថ្ងៃលិចកាន់តែស្រួល។",
    },
  ],
  "feed-4": [
    {
      id: "comment-4",
      author: "Sophea",
      avatar: "/assets/sophea.webp",
      timestamp: "26m",
      text: "The matcha is lovely and the upstairs seats are great for reading.",
      textKm: "ម៉ាត់ឆាឆ្ងាញ់ ហើយកន្លែងអង្គុយជាន់លើសមស្របសម្រាប់អានសៀវភៅ។",
    },
  ],
}
