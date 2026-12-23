---
name: reviews-section
description: Design and build a reviews, testimonials or social proof section that people believe - single quote, quote grid, review wall, rating summary, logo row, video testimonial or case-study strip. Covers choosing the format from the proof you really have, layout values, long and short quotes, marquees that can be paused, avatars, and honest markup. Use for testimonials, customer quotes, star ratings, "trusted by" rows, wall of love, or any social proof on a page.
---

# Reviews section

Most generated testimonial sections fail the same way: three equal cards, five gold stars, a
stock face and "This product changed our business!" by a person who does not exist. Visitors skip
it. A believable section is specific, uneven and checkable.

## 1. Use only real proof

Ask what exists: quotes, ratings, names, logos, numbers, and permission to use them.

- **Never invent** a review, name, face, rating, count or customer logo. Fake reviews are illegal
  in many places, including under the US FTC rule and EU and UK consumer law.
- With nothing real yet, build the layout with obvious placeholders, `[Customer quote: what
  changed, with a number]`, and list them in the hand-over. No AI-generated faces: use initials.
- Trim quotes with an ellipsis, never reword them. Keep the date and the source link.
- Disclose it when the reviewer was paid, given the product, or works with you.

## 2. Pick the format from the proof

| You have | Build | Where |
|---|---|---|
| One strong quote from a known name | One large quote, nothing beside it | After the claim it supports |
| 3 to 6 good quotes | Uneven grid: one lead quote at double width | After the features |
| 12 or more short ones | Review wall in columns | Lower on the page |
| A platform rating (App Store, G2, Google) | Score, count, platform name and link, on one line | Under the hero button |
| Known customers, permission given | One row of 5 to 7 single-colour logos | Under the hero |
| A measured result | Number, one sentence, link to the case study | Beside pricing |
| Video | Poster, name, length; plays on click with captions | In place of the lead quote |

Use one or two formats on a page. Put the quote that answers an objection next to the thing people
doubt: the price quote by pricing, the setup quote by the setup steps.

## 3. Choose and order the quotes

Good quotes name a before, an after, or a number. Lead with the one a sceptic would find hardest to
dismiss. Mix lengths and kinds of customer. A mild criticism inside a good review adds trust: keep
it. Bold at most one phrase per quote, and only the reviewer's own words.

## 4. Layout values

| Part | Value |
|---|---|
| Lead quote | 28 to 40px, line height 1.2 to 1.3, at most 32 characters per line on desktop |
| Card quote | 16 to 18px, line height 1.5, 45 to 60 characters per line |
| Card padding | 24px on phones, 28 to 32px from tablet; quote to person 20 to 24px |
| Gaps | 16 to 24px between cards; the section's own padding at least three times that |
| Avatar | 40px (48 in the lead), real photo or initials, `alt=""` as the name is beside it |
| Name and role | 14 to 15px; name medium weight, role in the muted colour at 4.5:1 or better |

- Let cards take their natural height. Equal heights leave holes under short quotes.
- Separate cards by a tone or a hairline, not border and shadow and gradient together.
- Use real quotation marks in the text and hang the opening one. Skip the giant decorative quote.
- Stars only for a rating that exists: show the number too, and give the group one text label.
- Cut long reviews at about 60 words with a "Read the full review" link, not a fading box.

## 5. Movement

A still section is the default. If a moving wall suits the page:

- It pauses on hover, on focus inside it, and with a **visible pause button**: WCAG 2.2.2 requires
  a way to stop anything that moves by itself for more than five seconds.
- With reduced motion, and on screens too narrow for three columns, it is a normal list with
  everything readable. Clipping a stacked wall hides whole columns on phones.
- 30 to 40px a second, neighbouring columns at different speeds. Copies made for the loop are
  `aria-hidden` and `inert`.
- No auto-advancing carousel. If space forces one, use CSS scroll snap with real buttons and show
  part of the next card.

## 6. Markup

`figure` holds a `blockquote` and a `figcaption`; the group is a list. `assets/reviews.html` is a
working example with a lead quote, an uneven grid and an accessible wall; it holds placeholders
only. Take the parts you need and use the page's own tokens and type.

Do not add `Review` or `AggregateRating` structured data for reviews of your own business that you
host yourself: Google does not show stars for those. It is fine on a product page whose reviews are
visible on that page.

## 7. Check

Look at it at 360, 768 and 1280px with the longest real quote, a six-word quote, a long name and a
missing photo. Tab through it, turn on reduced motion, and read it without styles. Then ask of each
quote: could a competitor use it unchanged? If so, replace it.
