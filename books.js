/**
 * =============================================
 *   BOOKSPACE — YOUR LIBRARY CATALOG
 * =============================================
 *
 * HOW TO ADD CHAPTERS
 * ─────────────────────
 * Upload your file to your AWS S3 bucket (make the object public),
 * then paste the S3 link as the `url` for each chapter.
 *
 * Example S3 URL:
 *   https://your-bucket.s3.amazonaws.com/soa/chapter1.pdf
 *
 * Supported formats: PDF, .docx, .doc, .pptx, images, etc.
 *
 * =============================================
 */

const LIBRARY = {
  libraryName:    "The Bookspace",
  libraryTagline: "A quiet corner of the world, for readers.",
  authorName:     "The Author",

  books: [
    {
      id:          "soa",
      title:       "SOA",
      subtitle:    "A Novel",
      author:      "The Author",
      genre:       "Fiction",
      description: "A sweeping story of ambition, consequence, and the architecture of human souls. Step into a world where every decision echoes through time.",
      coverColor:  "#6B2D0E",
      spineColor:  "#3d1a08",
      accentColor: "#D4AF37",
      year:        "2025",
      chapters: [
        {
          title: "Contents",
          url:   "https://your-bucket.s3.amazonaws.com/soa/contents.pdf",
        },
        {
          title: "Chapter 1",
          url:   "https://your-bucket.s3.amazonaws.com/soa/chapter1.pdf",
        },
        {
          title: "Chapter 2",
          url:   "https://your-bucket.s3.amazonaws.com/soa/chapter2.pdf",
        },
        {
          title: "Chapter 3",
          url:   "https://your-bucket.s3.amazonaws.com/soa/chapter3.pdf",
        },
        {
          title: "Chapter 4",
          url:   "https://your-bucket.s3.amazonaws.com/soa/chapter4.pdf",
        },
        {
          title: "Chapter 5",
          url:   "https://your-bucket.s3.amazonaws.com/soa/chapter5.pdf",
        },
        {
          title: "Chapter 6",
          url:   "https://your-bucket.s3.amazonaws.com/soa/chapter6.pdf",
        },
        {
          title: "Chapter 7",
          url:   "https://your-bucket.s3.amazonaws.com/soa/chapter7.pdf",
        },
        {
          title: "Chapter 8",
          url:   "https://your-bucket.s3.amazonaws.com/soa/chapter8.pdf",
        },
        {
          title: "Chapter 9",
          url:   "https://your-bucket.s3.amazonaws.com/soa/chapter9.pdf",
        },
      ],
    },

    // ── ADD MORE BOOKS BELOW ─────────────────────────────────────────
    //
    // {
    //   id:          "second-book",
    //   title:       "My Second Book",
    //   subtitle:    "A Story",
    //   author:      "The Author",
    //   genre:       "Mystery",
    //   description: "...",
    //   coverColor:  "#1a3a5c",
    //   spineColor:  "#0d1f33",
    //   accentColor: "#C0A080",
    //   year:        "2026",
    //   chapters: [
    //     { title: "Chapter 1", url: "https://your-bucket.s3.amazonaws.com/book2/ch1.pdf" },
    //     { title: "Chapter 2", url: "https://your-bucket.s3.amazonaws.com/book2/ch2.pdf" },
    //   ],
    // },
  ],
};
