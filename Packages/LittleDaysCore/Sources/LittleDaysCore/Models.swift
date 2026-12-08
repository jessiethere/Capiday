import Foundation

public struct Habit: Codable, Identifiable, Equatable {
    public var id: String
    public var title: String
    public var theme: String
    public var kind: String
    public var target: Int
    public var minutes: Int
}

public struct HabitCheck: Codable, Equatable {
    public var habitId: String
    public var date: String
    public var minutes: Int
    // V3.1 check-in reflection. Still unique per (habitId, date); private unless shareNote is true.
    public var detail: String?
    public var note: String?
    public var mood: String?
    public var photo: String?
    public var shareNote: Bool?
    public var updatedAt: String?
}

/// V3.1 optional weekly ("week", key = Monday yyyy-MM-dd) or monthly ("month", key = yyyy-MM) reflection.
public struct GrowthReflection: Codable, Identifiable, Equatable {
    public var id: String
    public var period: String
    public var key: String
    public var wentWell: String?
    public var challenges: String?
    public var learned: String?
    public var nextFocus: String?
    public var updatedAt: String?
}

/// V6.6 (Labs): one thing to do today; done ones show on the day's list.
public struct DayPlan: Codable, Identifiable, Equatable {
    public var id: String
    public var text: String
    public var done: Bool
}

public struct JournalBook: Codable, Identifiable, Equatable {
    public var id: String
    public var title: String
    public var category: String
    public var color: String
    public var cover: String
    public var description: String?
    public var coverTemplate: String?
    public var coverFont: String?
    public var coverDecoration: String?
    /// "media:<id>" (own upload) or "photo:<id>" (photo library); magazine covers use it.
    public var coverImage: String?
    /// The sample journals were switched to magazine covers once.
    public var coverRestyled: Bool?
    public var visibility: String?
    public var fields: [BookField]?
    /// V6.2: music that plays while this book is open (library.json "music" id).
    public var music: String?
    /// V7.6: my own tags for this book ("阅读", "健身", …), for the shelf filter and search.
    public var tags: [String]?
    /// V10.60: the book's page order ("date" = default, "date-desc", "custom")
    /// and, for "custom", the pages' keys ("yyyy-MM-dd|momentId") in order.
    public var pageOrder: String?
    public var customOrder: [String]?
    /// V10.74: the example photos kept with the book, so its cover stays as
    /// chosen (optional; older books work them out from their id as before).
    public var coverSample: CoverSample?
    /// V10.78 (CAP-E003): a font was chosen for this book (new books, or an
    /// older book once a font is picked), so magazine covers use it for the
    /// title too. Optional; older books without it keep each magazine's type.
    public var coverFontChosen: Bool?
    /// V10.97 · Memory Studio: a book made from a trip's photos and videos at
    /// once (optional; every other book has none). It is an ordinary journal —
    /// its pages are the usual pages with this book's id.
    public var memory: MemoryBookInfo?
    /// V10.101 · Book Style (整本书风格): the look of the whole book; nil = as each page is.
    public var bookStyle: BookStyle?
    /// V2 · Behind the Moments (回忆背后的故事): the person's own words and
    /// voice about a moment, a day or the whole book. Optional; a later
    /// thought is a new story (the first is never overwritten).
    public var stories: [BookStory]?
    /// V2 · Creative Studio: the share choices last used for this book.
    public var share: BookShareSettings?
    /// V10.112 (CAP-E006): the shape new pages of this book take ("9:16",
    /// "4:5" or "1:1"). Optional: books made before have none and keep
    /// making 4:5 pages (memory books keep `memory.ratio`). New books: "9:16".
    public var pageRatio: String?
}

/// V2 · One story of a book (`Public/js/stories.mjs`).
public struct BookStory: Codable, Identifiable, Equatable {
    public var id: String
    /// "moment", "day" or "book".
    public var scope: String
    /// The day ("yyyy-MM-dd") for moment / day stories.
    public var date: String?
    /// The page (moment id) a moment story is about.
    public var momentId: String?
    /// "open" (before / at the start) or "end" (after / closing words).
    public var place: String?
    public var text: String?
    public var audio: [StoryAudio]?
    /// The inspiration question that was showing, if the person asked for one.
    public var prompt: String?
    /// What the story is about (experience date), when it differs from `date`.
    public var experienceDate: String?
    /// When it was first recorded and last edited (ISO 8601).
    public var createdAt: String?
    public var editedAt: String?
}

/// V2 · A voice recording of a story: the original sound, kept as recorded.
public struct StoryAudio: Codable, Identifiable, Equatable {
    public var id: String
    /// "media:<id>" in the media store.
    public var source: String
    public var name: String?
    public var mime: String?
    public var duration: Double?
    public var recordedAt: String?
}

/// V2 · Creative Studio choices (分享与创作). Private by default.
public struct BookShareSettings: Codable, Equatable {
    /// "cards", "film", "pdf" or "link".
    public var out: String?
    /// "original", "9:16", "4:5", "3:4" or "1:1".
    public var ratio: String?
    /// "png" or "jpg".
    public var fmt: String?
    /// "15", "30", "60" or "full".
    public var length: String?
    public var hideDate: Bool?
    public var stories: Bool?
    public var voice: Bool?
    public var sound: Bool?
    public var sign: Bool?
}

/// V10.101 · Date Tag (日期标签) settings, on a book (its default) or a page
/// (where it differs). Every field optional; nil = the default (shown, the
/// app's language, short format, weekday on, no year, the capture date).
public struct DateTagSettings: Codable, Equatable {
    public var show: Bool?
    /// "app", "zh" or "en" — independent of the app's language.
    public var lang: String?
    /// "short", "long" or "numeric".
    public var format: String?
    public var weekday: Bool?
    public var year: Bool?
    /// "capture" (the photos' capture day) or "custom".
    public var source: String?
    /// "yyyy-MM-dd" when source is "custom" (only what is shown; media metadata is never changed).
    public var custom: String?
}

/// V10.101 · Book Style: "" / nil = each page keeps its own.
public struct BookStyle: Codable, Equatable {
    public var dateTag: DateTagSettings?
    /// A paper template id (features.json "templates").
    public var paper: String?
    /// "bare", "border" or "polaroid".
    public var frame: String?
    /// A font id for the generated words (titles, captions).
    public var font: String?
    /// "on" or "off" (automatic stickers).
    public var deco: String?
    /// The CAPIDAY footer: "on" or "off"; nil = the reader's setting.
    public var folio: String?
}

/// V10.97 · Memory Studio: where a memory book came from.
public struct MemoryBookInfo: Codable, Equatable {
    /// First and last day of the photos ("yyyy-MM-dd").
    public var from: String
    public var to: String
    /// "draft" until 保存 / Save in Memory Studio, then "saved".
    public var state: String?
    /// The look its pages were laid out in ("editorial", "cozy", "playful").
    public var style: String?
    /// V10.99: the shape of its pages, "9:16" (phone, new books) or "4:5"; nil = 4:5.
    public var ratio: String?
    public var createdAt: String?
    /// Days that had nothing before the book (removed again if it is discarded while a draft).
    public var newDays: [String]?
    /// V2: "later" once the person answered the story question with "the photos are enough".
    public var invited: String?
}

/// V10.74: the example photos a cover template shows when the book has no
/// photo of its own (or around it, e.g. a collage). Valid only for the
/// template (`template`) and own photo (`own`, "" for none) they were kept
/// for; "photo:<id>" library references.
/// V10.78 · Memory Wall v1.0. Keys name where a card comes from
/// ("photo:<page id>:<layer id>", "page:<page id>" or "page:day:<date>").
/// V10.84: one stamped date in `DayState.recordedDays`.
/// V10.105 · one item in 最近删除 (Public/js/trash.mjs). `kind` is "book" or
/// "page". The book and the page copies are kept exactly as they were (as
/// JSON), so a restore brings back every field, including ones this Swift
/// model does not name.
public struct TrashItem: Codable, Equatable {
    public var id: String
    public var kind: String
    public var deletedAt: String
    public var bookId: String?
    /// kind "book": the book as it was, and its place on the shelf.
    public var book: JSONValue?
    public var shelfIndex: Int?
    /// [{ date, momentId, at, entry, draft, orderAround? }]: momentId "" = the day's own page;
    /// orderAround (QA r4 X3): the keys around it in its book's custom order.
    public var pages: [JSONValue]?
    /// [{ role, day }]: days that held nothing but these pages.
    public var shells: [JSONValue]?
}

public struct RecordedDay: Codable, Equatable {
    public var at: String?
    public init(at: String? = nil) { self.at = at }
}

public struct MemoryWallSetting: Codable, Equatable {
    public struct Hidden: Codable, Equatable {
        public var at: String?
        public var ref: String?
    }
    public struct Page: Codable, Equatable {
        public var key: String
        public var addedAt: String?
    }
    public var version: Int?
    public var order: String?
    public var hidden: [String: Hidden]?
    public var pages: [Page]?
    public var custom: [String]?
    public var updatedAt: String?
}

public struct CoverSample: Codable, Equatable {
    public var template: String
    public var own: String?
    public var photos: [String]
}

public struct BookField: Codable, Identifiable, Equatable {
    public var id: String
    public var label: String
    public var type: String
    public var options: [String]?
    public var labelZh: String?
    public var labelEn: String?
}

public struct JournalMedia: Codable, Identifiable, Equatable {
    public var id: String
    public var kind: String
    public var name: String
    public var mime: String
    public var source: String
    public var size: Int?
    public var duration: Double?
    public var poster: String?
    /// "recording" for microphone voice notes.
    public var origin: String?
    /// V3.8: a video's own pixel size, so portrait clips land upright.
    public var width: Double?
    public var height: Double?
    /// V10.63: a sound's loudness in 20 bars (0–1), worked out once when it
    /// is added; nil for older clips (the player draws a steady pattern).
    public var peaks: [Double]?
    /// V2 · a video's original capture time (ISO 8601) and where it came from:
    /// "video-original" (camera metadata), "photos-library", "video-created"
    /// (the file's own time, needs checking), "user"; `zone` the place's UTC
    /// offset ("-07:00"). The file itself is never changed.
    public var capturedAt: String?
    public var dateSource: String?
    public var zone: String?
    /// V2 · black thumbnails: the cover frame was picked by the person / already checked for darkness.
    public var posterChosen: Bool?
    public var posterChecked: Bool?
    /// V10.111 (CAP-045) · how many times making a cover failed (it is tried
    /// again, up to a few times; absent once a cover is made).
    public var posterTries: Int?
}

public struct JournalTextStyle: Codable, Equatable {
    public var size: Double?
    public var color: String?
    public var weight: Int?
    public var spacing: Double?
    /// V10.1: "left" / "center" / "right" for a page's title or words (optional; absent = the page's own alignment).
    public var align: String?
}

/// V10.6 rich text: bold / italic / underline / strikethrough on part of a
/// text. The words stay a plain `String` (`title`, `body`, a text box's
/// `text`); a mark is a range over that string. `start` / `end` are UTF-16
/// offsets (end exclusive) — the same unit as a JavaScript string index in
/// the Web app and as `NSRange` over `NSString` here, so
/// `NSRange(location: start, length: end - start)` names the same characters
/// on both sides. Stored lists are sorted and do not overlap; a page without
/// formatting has no list at all. Absent flags mean "off".
/// V10.19: the page's quick type, chosen in the magazine view. It uses Journal
/// Studio's own values (font ids, colours, alignment) and applies to the
/// page's own words only (its line and its photos' lines).
public struct PageTypeStyle: Codable, Equatable {
    public var fontId: String?
    public var color: String?
    public var bold: Bool?
    public var align: String?
    public var scale: Double?
}

public struct TextMark: Codable, Equatable {
    public var start: Int
    public var end: Int
    public var bold: Bool?
    public var italic: Bool?
    public var underline: Bool?
    public var strike: Bool?

    public init(start: Int, end: Int, bold: Bool? = nil, italic: Bool? = nil, underline: Bool? = nil, strike: Bool? = nil) {
        self.start = start
        self.end = end
        self.bold = bold
        self.italic = italic
        self.underline = underline
        self.strike = strike
    }

    /// The range in an `NSString` / `NSAttributedString` of `text`, clipped to it.
    public func nsRange(in text: String) -> NSRange {
        let length = (text as NSString).length
        let from = max(0, min(start, length))
        let to = max(from, min(end, length))
        return NSRange(location: from, length: to - from)
    }
}

public enum JSONValue: Codable, Equatable {
    case string(String), number(Double), bool(Bool), object([String: JSONValue]), array([JSONValue]), null
    public init(from decoder: Decoder) throws {
        let value = try decoder.singleValueContainer()
        if value.decodeNil() { self = .null }
        else if let decoded = try? value.decode(Bool.self) { self = .bool(decoded) }
        else if let decoded = try? value.decode(String.self) { self = .string(decoded) }
        else if let decoded = try? value.decode(Double.self) { self = .number(decoded) }
        else if let decoded = try? value.decode([String: JSONValue].self) { self = .object(decoded) }
        else { self = .array(try value.decode([JSONValue].self)) }
    }
    public func encode(to encoder: Encoder) throws {
        var container = encoder.singleValueContainer()
        switch self {
        case .string(let value): try container.encode(value)
        case .number(let value): try container.encode(value)
        case .bool(let value): try container.encode(value)
        case .object(let value): try container.encode(value)
        case .array(let value): try container.encode(value)
        case .null: try container.encodeNil()
        }
    }
}

public struct StickerLayer: Codable, Identifiable, Equatable {
    public var id: String
    public var kind: String
    public var text: String
    public var x: Double
    public var y: Double
    public var scale: Double
    public var rotation: Double
    public var assetId: String?
    public var mediaRef: String?
    public var fontId: String?
    public var fontSize: Double?
    public var color: String?
    public var weight: Int?
    public var spacing: Double?
    public var align: String?
    /// V10.6: formatting on parts of `text` (kind == "text"); nil = plain.
    public var marks: [TextMark]?
    // V3.1 free layout. x/y are the centre in % of the canvas, w is % of canvas width, h % of canvas height.
    public var w: Double?
    public var h: Double?
    public var crop: LayerCrop?
    public var frame: String?
    public var tape: Bool?
    // kind == "growth": a live card that references a HabitCheck instead of copying it.
    public var habitId: String?
    public var checkDate: String?
    // kind == "video" / "audio": a clip from the page's media placed on the paper.
    public var clipId: String?
    // kind == "photo", V3.6 photo editor: mediaRef is the edited picture,
    // sourceRef the untouched original, edit the settings to re-edit from it.
    public var sourceRef: String?
    public var edit: PhotoEdit?
    /// V10.104 (kind == "photo"): a Live Photo's paired motion (its still is
    /// mediaRef). Nil for every other photo and for older pages.
    public var live: LivePhotoMotion?
    // V3.8: landscape / portrait / square / circle / arch / heart / film.
    public var shape: String?
    // V5.2: a hand drawing (kind == "photo", a transparent PNG trimmed to the
    // ink); it keeps its place instead of joining photo layouts.
    public var drawing: Bool?
    // V5.3: the photo's own shape (width / height), for the smart layout.
    public var aspect: Double?
    // V6.4: a sticker the story kit placed in an empty corner (replaced when
    // the page's look or kit changes).
    public var deco: Bool?
    // V6.5 (Quick Create V2): made by the layout engine (replaced on re-layout);
    // a text bound to a Moment's own words ("title" / "time"), `of` the Moment
    // id on the day spread, shown as an excerpt / after the time / on a chip.
    public var gen: Bool?
    public var bind: String?
    public var of: String?
    public var excerpt: Int?
    public var prefix: String?
    public var chip: String?
    // V10.19: a photo's own words (kind == "photo"), and a text bound to them
    // (bind == "caption", captionOf = that photo layer's id).
    public var caption: String?
    public var captionOf: String?
    // V10.58 (kind == "photo"): when it was taken and where that time came
    // from ("exif-original" / "exif-digitized" are real capture times;
    // "exif-modified" (an editor's export time), "file" and "none" are not),
    // and its place in the order the person picked / arranged the photos.
    public var capturedAt: String?
    public var captureTimeSource: String?
    public var photoOrder: Int?
    // V10.63 (kind == "audio"): the player's look on the paper —
    // "minimal" (nil = minimal), "recorder" or "vinyl". Only the look.
    public var skin: String?
    // V10.80 (kind == "text" / "audio"): a thought or voice note added later
    // for one photo on the page — that photo layer's id. Nil = the page's own.
    public var forPhoto: String?
    // V2 · Behind the Moments: the story whose words / voice this layer shows,
    // which part of it, and its role ("head", "words", "written").
    public var storyId: String?
    public var storyPart: Int?
    public var storyRole: String?
    /// V2: line spacing of a text layer (story words: 1.55).
    public var lineHeight: Double?
    /// V10.112 (CAP-063): which looks the person chose on this layer by hand
    /// ("font", "frame" → true), so Book Style keeps them. Optional; older
    /// layers have none (Book Style then protects any look that is not a default).
    public var styleOwn: [String: Bool]?

    public init(text: String, x: Double = 80, y: Double = 60) {
        self.id = UUID().uuidString
        self.kind = "sticker"
        self.text = text
        self.x = x
        self.y = y
        self.scale = 1
        self.rotation = -12
    }
}

/// V10.104 · Live Photo: the short motion (with its sound) kept beside the
/// still. `video` is a media reference ("media:<id>"); `on == false` means the
/// person turned the motion off for this photo (the file is kept).
public struct LivePhotoMotion: Codable, Equatable {
    public var video: String
    public var duration: Double?
    /// The motion's width / height.
    public var aspect: Double?
    /// The camera's capture date of the motion ("2026-11-24T09:15:00+0800").
    public var captured: String?
    public var on: Bool?
}

/// Photo editor settings (filters, crop ratio, adjustments, title on the picture).
public struct PhotoEdit: Codable, Equatable {
    public var filter: String?
    public var brightness: Double?
    public var contrast: Double?
    public var saturation: Double?
    public var warmth: Double?
    public var ratio: String?
    public var zoom: Double?
    public var x: Double?
    public var y: Double?
    public var rotate: Int?
    public var text: PhotoEditText?
}

public struct PhotoEditText: Codable, Equatable {
    public var value: String
    public var style: String?
    public var color: String?
    public var size: Double?
    public var x: Double?
    public var y: Double?
}

public struct LayerCrop: Codable, Equatable {
    public var x: Double
    public var y: Double
    public var zoom: Double
    /// V10.20: the part of the picture chosen in the crop editor (fractions of
    /// the picture) and the picture's width / height then; x / y / zoom above
    /// are what the current frame shows of it. The picture is never re-cut.
    public var rect: CropRect?
    public var aspect: Double?
}

public struct CropRect: Codable, Equatable {
    public var x: Double
    public var y: Double
    public var w: Double
    public var h: Double
}

/// V3.1: an ordered chapter inside one day (JournalEntry stays the date container).
public struct JournalMoment: Codable, Identifiable, Equatable {
    public var id: String
    public var title: String?
    public var time: String?
    public var body: String?
    public var mood: String?
    public var tags: [String]?
    public var bookId: String?
    public var template: String?
    public var font: String?
    // V6.7: the words' own font (the type bar changes title and words apart).
    public var bodyFont: String?
    // V5.5: the look of this page's title and words (type bar).
    public var textStyle: JournalTextStyle?
    public var bodyStyle: JournalTextStyle?
    /// V10.6: formatting on parts of `title` / `body`; nil = plain.
    public var titleMarks: [TextMark]?
    public var bodyMarks: [TextMark]?
    public var layers: [StickerLayer]?
    public var media: [JournalMedia]?
    public var collapsed: Bool?
    public var layoutTemplate: String?
    public var layoutEdited: Bool?
    // V5.3: layoutTemplate "smart" keeps each photo's own shape; which of its
    // three looks (clean / scrapbook / hero) is shown.
    public var layoutVariant: Int?
    /// V6.5: layoutTemplate "scrapbook" (Quick Create V2): editorial / cozy / playful.
    public var layoutStyle: String?
    /// V10.99: "9:16" for a phone page (new memory books); nil = the 4:5 page.
    /// V10.112 (CAP-E006): also "1:1" (a square page).
    public var pageRatio: String?
    /// V10.112 (CAP-063): looks chosen on this page by hand ("paper", "font"
    /// → true); Book Style keeps them unless 统一 is chosen. Optional.
    public var styleOwn: [String: Bool]?
    /// V10.114: a words page made by 接到下一页 — the page it continues
    /// ("day" for the day page) and what stood between the two halves ("\n"
    /// or ""), so words moved again keep their paragraphs. Optional.
    public var wordsFrom: String?
    public var wordsJoin: String?
    /// V10.101: the day its photos were taken ("yyyy-MM-dd"), for its date tag.
    public var captureDate: String?
    /// V10.101: this page's own date tag settings (only where it differs from its book).
    public var dateTag: DateTagSettings?
    /// V10.101: the arrangement chosen for a phone page (0 automatic … 3).
    public var phoneVariant: Int?
    /// V10.19: quick type for this page (magazine view).
    public var typeStyle: PageTypeStyle?
    /// Page background, e.g. "scene:color-peach" (library.json "scenes").
    public var backdrop: String?
    /// V6.0: background music for this page, a library.json "music" id.
    public var music: String?
    /// V6.3: when this Moment's photos were taken (ISO 8601), from today's story.
    public var capturedAt: String?
    /// V6.4: the story kit (library.json "kits" id) this page is styled with.
    public var kit: String?
    public var visibility: String?
    public var updatedAt: String?
    public var savedAt: String?
    /// V10.80: the 每日一问 this page answers (shown as a small line); nil = none.
    public var prompt: JournalPrompt?
    /// Round 9 (CAP-233): on a 今日灵感 page laid out from round 9 on, where
    /// its question sits (top, % of the page height) and the light rule under
    /// it; the question is then shown centred. nil = the small line at the top
    /// (every page made before). Optional; older builds ignore it.
    public var promptSpot: ReflectionPromptSpot?
    /// Round 10 (CAP-293): the look chosen for a 今日灵感 page — "balanced"
    /// (nil, the default), "photo" (photos first, larger) or "words" (the
    /// answer first, larger). The question stays at the top and the date at
    /// the bottom in every look. Optional; older builds ignore it.
    public var reflectLayout: String?
    /// V2 · a story page of the book: its story's id, the part (0…), and
    /// "moment" / "day" / "book".
    public var storyId: String?
    public var storyPart: Int?
    public var storyScope: String?
    /// V2: a short story line shown as this page's title (kept apart so sharing can leave it out).
    public var storyLine: String?
    /// V2 · where captureDate came from ("video-original", "photos-library",
    /// "video-created", "exif-original", "neighbour", "user", …); true when it
    /// needs checking (待确认); when the page was imported / its date fixed.
    public var dateSource: String?
    public var dateUncertain: Bool?
    public var importedAt: String?
    public var dateFixedAt: String?
    /// V10.116 (QA r3, CAP-120): after Book Style changed this page's shape,
    /// the shape it had and where each item was before and after, so changing
    /// back gives the page back exactly. Optional; nothing else reads it.
    public var ratioOrigin: PageRatioOrigin?
    /// V10.117 (QA r4, CAP-120): a page the App laid out again for a new
    /// shape keeps its shape and layout before (`ratio`, `look`, `keep`:
    /// layers and look fields), so changing back gives it back exactly.
    /// Optional; free-form JSON.
    public var ratioRelaid: JSONValue?
}

/// V10.116 · a page's shape before a Book Style ratio change, with each
/// item's place (x / y / w / h / scale) before and after, by layer id.
public struct PageRatioOrigin: Codable, Equatable {
    public var ratio: String
    public var before: [String: [String: Double]]
    public var after: [String: [String: Double]]
    /// Round 6 (CAP-165): how much the first fit scaled the page (optional;
    /// older origins have none). Used to map moved items back to the original shape.
    public var scale: Double?
}

/// Round 9 (CAP-233) · the question's place on a 今日灵感 page (% of the
/// page height): its top, and the light rule between it and the answer.
public struct ReflectionPromptSpot: Codable, Equatable {
    public var y: Double
    public var rule: Double?
}

/// V10.80 · 每日一问 / Daily prompt: the question's id in the app's question
/// list and its words as they were shown when the page was written.
public struct JournalPrompt: Codable, Equatable {
    public var id: String
    public var text: String?
}

public struct JournalEntry: Codable, Identifiable, Equatable {
    public var id: String
    public var date: String
    public var title: String
    public var body: String
    public var mood: String
    public var bookId: String
    public var photo: String
    public var template: String
    public var font: String
    public var layers: [StickerLayer]
    public var isDemo: Bool
    public var updatedAt: String
    public var media: [JournalMedia]?
    public var fieldValues: [String: JSONValue]?
    public var textStyle: JournalTextStyle?
    // V5.5: size / colour chosen for the page's words in the type bar.
    public var bodyStyle: JournalTextStyle?
    public var bodyFont: String?
    /// V10.6: formatting on parts of `title` / `body`; nil = plain.
    public var titleMarks: [TextMark]?
    public var bodyMarks: [TextMark]?
    /// V10.7: "draft" (still being made) or "completed" (finished). It belongs
    /// to the whole record — the cover and all its pages — never to one page.
    /// nil (records saved before V10.7) means completed. Being saved on the
    /// device is a separate matter: a draft is saved too.
    public var status: String?
    /// V6.0: background music for the day's cover page (library.json "music" id).
    public var music: String?
    public var visibility: String?
    public var moments: [JournalMoment]?
    public var layoutTemplate: String?
    public var layoutEdited: Bool?
    // V5.3: layoutTemplate "smart" keeps each photo's own shape; which of its
    // three looks (clean / scrapbook / hero) is shown.
    public var layoutVariant: Int?
    /// V6.5: layoutTemplate "scrapbook" (Quick Create V2): editorial / cozy / playful.
    public var layoutStyle: String?
    /// V10.19: quick type for this page (magazine view).
    public var typeStyle: PageTypeStyle?
    /// Page background, e.g. "scene:color-peach" (library.json "scenes").
    public var backdrop: String?
    /// V10.44 (D3): the day cover is hidden from reading and counting (a
    /// display choice; the cover's layers stay). nil / false = shown.
    public var dayCoverHidden: Bool?
    /// V10.44 (S4-B): the photo the person chose for the day cover, per
    /// Moment id (from the day, the book or Photos); the Moment keeps its own.
    public var coverPhotos: [String: DayCoverPhoto]?

    public init(id: String = UUID().uuidString, date: String, title: String = "", body: String = "", mood: String = "☀️", bookId: String = "daily", photo: String = "", template: String = "cute", font: String = "serif", isDemo: Bool = false) {
        self.id = id
        self.date = date
        self.title = title
        self.body = body
        self.mood = mood
        self.bookId = bookId
        self.photo = photo
        self.template = template
        self.font = font
        self.layers = []
        self.isDemo = isDemo
        self.updatedAt = ISO8601DateFormatter().string(from: Date())
        self.media = []
        self.fieldValues = [:]
        self.visibility = "private"
    }
}

/// V10.44: a photo chosen for a day cover (`JournalEntry.coverPhotos`).
public struct DayCoverPhoto: Codable, Equatable {
    public var reference: String
    public var name: String?
    public var aspect: Double?
}

public extension JournalEntry {
    /// V10.7: true while the record is still being made.
    var isDraft: Bool { status == "draft" }
}

public struct DayState: Codable {
    public var schemaVersion = 1
    public var habits: [Habit]
    public var books: [JournalBook]
    public var entries: [JournalEntry]
    public var checks: [HabitCheck]
    public var drafts: [String: JournalEntry]
    public var reflections: [GrowthReflection]?
    /// V6.6 (Labs): things to do, by day ("yyyy-MM-dd"), at most 5 each.
    public var plans: [String: [DayPlan]]?
    /// V7.7: the optional Little Keeper companion (absent until chosen).
    public var keeper: KeeperProfile?
    /// V10.78: the Memory Wall's own setting (hidden photos, whole pages on
    /// the wall, the person's order). Optional; absent = the wall as before.
    public var wall: MemoryWallSetting?
    /// V10.84 集章卡: the journal dates ("yyyy-MM-dd") that once had a kept
    /// page, with when each was first seen. Only grows (a date stays after its
    /// pages are deleted or moved: an empty stamp). Optional; absent = derived
    /// from the pages there are now. Written by the web app's Store only.
    public var recordedDays: [String: RecordedDay]?
    /// V10.105 最近删除 / Recently Deleted: books and pages deleted in the last
    /// 30 days, kept whole so they can be put back. Optional; absent = nothing
    /// deleted (older journals). Written by the web app's Store only.
    public var trash: [TrashItem]?

    public init(seed: Seed, today: String = DayKey.string()) {
        habits = seed.habits
        books = seed.books
        checks = []
        drafts = [:]
        entries = seed.journals.map { item in
            JournalEntry(id: item.id, date: DayKey.adding(item.dayOffset, to: today), title: item.title, body: item.body, mood: item.mood, bookId: item.bookId, photo: item.photo, template: item.template, font: item.font, isDemo: true)
        }
    }

    public mutating func toggleCheck(habitId: String, date: String, minutes: Int = 0) {
        guard habits.contains(where: { $0.id == habitId }) else { return }
        if let index = checks.firstIndex(where: { $0.habitId == habitId && $0.date == date }) {
            checks.remove(at: index)
        } else {
            checks.append(HabitCheck(habitId: habitId, date: date, minutes: max(0, minutes)))
        }
    }

    public mutating func save(_ entry: JournalEntry) {
        var entry = entry
        entry.isDemo = false
        entry.updatedAt = ISO8601DateFormatter().string(from: Date())
        if let index = entries.firstIndex(where: { $0.date == entry.date }) { entries[index] = entry }
        else { entries.append(entry) }
        drafts.removeValue(forKey: entry.date)
    }

    public func weeklyCount(habitId: String, date: String) -> Int {
        let start = DayKey.weekStart(date)
        let end = DayKey.adding(6, to: start)
        return checks.filter { $0.habitId == habitId && $0.date >= start && $0.date <= end }.count
    }
}

/// V7.7 Little Keeper: the companion's profile and permissions. Growth is
/// derived from the journal (never stored); `revisits` only lists the days an
/// "On this day" memory was opened. All optional, so older journals decode.
public struct KeeperProfile: Codable, Equatable {
    public var enabled: Bool?
    /// "cat" (Captain) — the only companion since V8.0; older values read as Captain
    public var animal: String?
    /// A hat from the character art (library.json "keepers" outfit); nil = default.
    public var outfit: String?
    public var name: String?
    /// "quiet" | "gentle" | "interactive"
    public var mode: String?
    /// V10.99: "quiet" (the drawing only) | "light" (finds earlier memories);
    /// off is `enabled == false`. nil reads as "light".
    public var companion: String?
    /// May look at earlier pages (on the device), Interactive mode only.
    public var allowMemories: Bool?
    /// May speak first, Interactive mode only.
    public var proactive: Bool?
    /// May send a page to a secure AI service (none is connected yet).
    public var aiConsent: Bool?
    /// "shown" | "dismissed" — the one-time invitation on Today.
    public var invite: String?
    public var lastStage: Int?
    public var revisits: [String]?
    /// Ids of recently used reply phrases (to avoid repeating itself).
    public var recent: [String]?
    public var since: String?
}
