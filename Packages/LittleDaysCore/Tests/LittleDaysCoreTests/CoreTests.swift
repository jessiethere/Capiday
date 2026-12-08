import XCTest
@testable import LittleDaysCore

final class CoreTests: XCTestCase {
    func testV3CatalogAndCommercialFontNotices() throws {
        let catalog = try SharedResources.decode(AssetCatalog.self, named: "library")
        XCTAssertEqual(catalog.fonts.count, 11)
        XCTAssertEqual(catalog.stickers.count, 23)
        XCTAssertEqual(Set(catalog.stickers.map(\.category)).count, 10)
        for font in catalog.fonts {
            let license = try SharedResources.libraryData(category: "fonts", filename: font.license)
            XCTAssertTrue(String(decoding: license, as: UTF8.self).contains("SIL OPEN FONT LICENSE"))
        }
        let sticker = try SharedResources.libraryData(category: "stickers", filename: catalog.stickers[0].nativeFile)
        XCTAssertGreaterThan(sticker.count, 1000)
        // Original scene illustrations (photo-like material) and their notice.
        let scenes = try XCTUnwrap(catalog.scenes)
        // Round 11: + the 12 Capiday Originals (three series).
        XCTAssertEqual(scenes.count, 51) // Round 11: + 6 solid colours (纯色)
        XCTAssertEqual(catalog.sceneCollections?.count, 6)
        XCTAssertEqual(scenes.filter { $0.retired == true }.count, 23)
        // Real photos for a page's picture (Unsplash License) and their source list.
        let photos = try XCTUnwrap(catalog.photos)
        XCTAssertEqual(photos.count, 78)
        XCTAssertEqual(catalog.photoCollections?.count, 13)
        XCTAssertEqual(photos.filter { $0.backdrop == true }.count, 10)
        let photo = try SharedResources.libraryData(category: "photos", filename: photos[0].file)
        XCTAssertEqual(Array(photo.prefix(2)), [0xFF, 0xD8])
        XCTAssertTrue(String(decoding: try SharedResources.libraryData(category: "photos", filename: photos[0].license), as: UTF8.self).contains("Unsplash License"))
        let scene = try SharedResources.libraryData(category: "scenes", filename: scenes[0].file)
        XCTAssertTrue(String(decoding: scene, as: UTF8.self).hasPrefix("<svg"))
        XCTAssertNoThrow(try SharedResources.libraryData(category: "scenes", filename: scenes[0].license))
        XCTAssertThrowsError(try SharedResources.libraryData(category: "fonts", filename: "../../seed.json"))
        // Original background music (tools/make_music.py) and its notice.
        let music = try XCTUnwrap(catalog.music)
        XCTAssertEqual(music.count, 8)
        // V6.4 story kits use fonts and stickers that exist.
        let kits = try XCTUnwrap(catalog.kits)
        XCTAssertEqual(kits.map(\.id), ["cream", "blush", "sage", "kraft"])
        XCTAssertTrue(kits.allSatisfy { kit in kit.stickers.allSatisfy { id in catalog.stickers.contains { $0.id == id } } })
        let track = try SharedResources.libraryData(category: "music", filename: music[0].file)
        XCTAssertGreaterThan(track.count, 100_000)
        XCTAssertTrue(String(decoding: try SharedResources.libraryData(category: "music", filename: music[0].license), as: UTF8.self).contains("Original music"))
        XCTAssertThrowsError(try SharedResources.libraryData(category: "music", filename: "LD-photo-latte-art.jpg"))
        // Little Keeper V8.0: Captain only (Normal, Happy, Sleepy, Peek), cut out of the approved reference.
        let keepers = try XCTUnwrap(catalog.keepers)
        // V10.8 added the no-hat look (holding the yarn ball): one "happy" picture.
        XCTAssertEqual(keepers.map(\.mood), ["normal", "happy", "sleepy", "peek", "happy"])
        XCTAssertEqual(Set(keepers.map(\.animal)), ["cat"])
        let keeperPNG = try SharedResources.libraryData(category: "keepers", filename: keepers[0].file)
        XCTAssertEqual(Array(keeperPNG.prefix(4)), [0x89, 0x50, 0x4E, 0x47])
        XCTAssertThrowsError(try SharedResources.libraryData(category: "keepers", filename: "LD-photo-latte-art.jpg"))
        // V10.17 Playroom: both looks have a stage; only the lemon hat has the
        // hug animation and a ball of its own. Every file is served.
        let play = try XCTUnwrap(catalog.keeperPlay)
        XCTAssertEqual(play.map(\.outfit), ["lemon", "yarn"])
        XCTAssertEqual(play[0].happy?.frames, 6)
        XCTAssertNotNil(play[0].ball)
        XCTAssertNil(play[1].happy)
        for file in play.flatMap(\.files) { XCTAssertFalse(try SharedResources.libraryData(category: "keepers", filename: file).isEmpty, file) }
    }

    func testLegacyJournalWithoutV3FieldsStillDecodes() throws {
        let seed = try SharedResources.decode(Seed.self, named: "seed")
        let state = DayState(seed: seed, today: "2026-11-07")
        var object = try JSONSerialization.jsonObject(with: JSONEncoder().encode(state)) as! [String: Any]
        var entries = object["entries"] as! [[String: Any]]
        for index in entries.indices { for key in ["media", "textStyle", "bodyFont", "visibility", "fieldValues"] { entries[index].removeValue(forKey: key) } }
        object["entries"] = entries
        let decoded = try JSONDecoder().decode(DayState.self, from: JSONSerialization.data(withJSONObject: object))
        XCTAssertEqual(decoded.entries[0].body, state.entries[0].body)
        XCTAssertEqual(decoded.entries[0].photo, state.entries[0].photo)
        XCTAssertNil(decoded.entries[0].media)
    }

    func testV3MediaFieldsFontsAndArtSurviveSwiftRoundTrip() throws {
        let seed = try SharedResources.decode(Seed.self, named: "seed")
        var object = try JSONSerialization.jsonObject(with: JSONEncoder().encode(DayState(seed: seed, today: "2026-11-07"))) as! [String: Any]
        var books = object["books"] as! [[String: Any]]
        books[0]["description"] = "我的植物"
        books[0]["visibility"] = "private"
        books[0]["coverTemplate"] = "floral-notebook"
        books[0]["music"] = "morning-piano"
        books[0]["tags"] = ["阅读", "self awareness"]
        object["keeper"] = ["enabled": true, "animal": "westie", "outfit": "beret", "name": "糯米", "mode": "interactive", "companion": "quiet", "allowMemories": false, "revisits": ["2026-11-10"]]
        books[0]["fields"] = [["id": "water", "label": "浇水", "type": "checkbox"]]
        object["books"] = books
        var entries = object["entries"] as! [[String: Any]]
        entries[0]["media"] = [["id": "clip", "kind": "audio", "name": "声音日记", "mime": "audio/webm", "source": "media:test-audio", "size": 200, "duration": 2.5]]
        entries[0]["fieldValues"] = ["water": true, "minutes": 12]
        entries[0]["font"] = "handwritten"
        entries[0]["bodyFont"] = "chinese"
        // V10.1: alignment chosen for the title / the words (optional).
        entries[0]["textStyle"] = ["size": 24, "color": "#2F2A26", "align": "center"]
        entries[0]["bodyStyle"] = ["align": "right"]
        entries[0]["layers"] = [["id": "art", "kind": "sticker", "text": "Little bear", "assetId": "bear", "x": 20, "y": 40, "scale": 1.2, "rotation": 15]]
        // V10.6: bold / italic / underline / strikethrough on part of the words (optional ranges over the plain text).
        entries[0]["body"] = "今天在思考要不要买电脑。"
        entries[0]["bodyMarks"] = [["start": 8, "end": 11, "bold": true, "underline": true]]
        entries[0]["titleMarks"] = [["start": 0, "end": 2, "italic": true]]
        // V10.7: the record's status (optional; absent = completed).
        entries[0]["status"] = "draft"
        object["entries"] = entries
        var decoded = try JSONDecoder().decode(DayState.self, from: JSONSerialization.data(withJSONObject: object))
        decoded.save(decoded.entries[0])
        let reloaded = try JSONDecoder().decode(DayState.self, from: JSONEncoder().encode(decoded))
        XCTAssertEqual(reloaded.entries[0].media?[0].source, "media:test-audio")
        XCTAssertEqual(reloaded.entries[0].layers[0].assetId, "bear")
        XCTAssertEqual(reloaded.entries[0].bodyFont, "chinese")
        XCTAssertEqual(reloaded.entries[0].textStyle?.align, "center")
        XCTAssertEqual(reloaded.entries[0].bodyStyle?.align, "right")
        XCTAssertEqual(reloaded.entries[0].bodyMarks, [TextMark(start: 8, end: 11, bold: true, underline: true)])
        XCTAssertEqual(reloaded.entries[0].titleMarks?[0].italic, true)
        XCTAssertNil(reloaded.entries[0].bodyMarks?[0].strike)
        // The range names the same characters as in the Web app (UTF-16 offsets).
        let marked = (reloaded.entries[0].body as NSString).substring(with: reloaded.entries[0].bodyMarks![0].nsRange(in: reloaded.entries[0].body))
        XCTAssertEqual(marked, "买电脑")
        XCTAssertNil(reloaded.entries[0].layers[0].marks)
        XCTAssertEqual(reloaded.entries[0].status, "draft")
        XCTAssertTrue(reloaded.entries[0].isDraft)
        XCTAssertEqual(reloaded.entries[0].fieldValues?["water"], .bool(true))
        XCTAssertEqual(reloaded.books[0].fields?[0].type, "checkbox")
        XCTAssertEqual(reloaded.books[0].music, "morning-piano")
        XCTAssertEqual(reloaded.books[0].tags, ["阅读", "self awareness"])
        XCTAssertEqual(reloaded.keeper?.animal, "westie")
        XCTAssertEqual(reloaded.keeper?.outfit, "beret")
        XCTAssertEqual(reloaded.keeper?.mode, "interactive")
        XCTAssertEqual(reloaded.keeper?.companion, "quiet")
        XCTAssertEqual(reloaded.keeper?.allowMemories, false)
    }
    func testV31MomentsFreeLayoutAndGrowthNotesRoundTrip() throws {
        let seed = try SharedResources.decode(Seed.self, named: "seed")
        var object = try JSONSerialization.jsonObject(with: JSONEncoder().encode(DayState(seed: seed, today: "2026-11-07"))) as! [String: Any]
        var entries = object["entries"] as! [[String: Any]]
        let photo: [String: Any] = ["id": "p1", "kind": "photo", "text": "a.jpg", "mediaRef": "media:p1", "x": 33, "y": 44, "w": 50, "h": 40, "scale": 1, "rotation": 7, "frame": "polaroid", "tape": true, "crop": ["x": 20, "y": 70, "zoom": 1.5], "sourceRef": "media:orig", "shape": "heart", "edit": ["filter": "warm", "brightness": 10, "ratio": "1:1", "rotate": 90, "text": ["value": "周末", "style": "label", "color": "#FFFFFF", "size": 9, "x": 50, "y": 82]]]
        let drawing: [String: Any] = ["id": "d1", "kind": "photo", "text": "drawing", "mediaRef": "media:ink", "x": 40, "y": 30, "w": 60, "h": 20, "scale": 1, "rotation": 0, "frame": "bare", "drawing": true, "aspect": 1.5]
        entries[0]["moments"] = [["id": "m1", "title": "Gym Session", "time": "08:00", "body": "squats", "tags": ["fitness"], "backdrop": "scene:color-peach", "music": "rainy-window", "capturedAt": "2026-11-09T08:10:00.000Z", "kit": "blush", "layoutStyle": "cozy", "textStyle": ["size": 30, "color": "#7D8E66"], "bodyStyle": ["size": 16], "layers": [photo, drawing], "media": [["id": "c", "kind": "audio", "name": "voice", "mime": "audio/webm", "source": "media:v", "origin": "recording"]]]]
        entries[0]["backdrop"] = "scene:sky-moon"
        entries[0]["photo"] = "photo:latte-art"
        entries[0]["layers"] = [["id": "g", "kind": "growth", "text": "Move", "habitId": "move", "checkDate": "2026-11-07", "x": 50, "y": 50, "w": 62, "scale": 1, "rotation": -2]]
        object["entries"] = entries
        object["checks"] = [["habitId": "move", "date": "2026-11-07", "minutes": 60, "detail": "Lower Body", "note": "左腿发力更好", "shareNote": false]]
        object["reflections"] = [["id": "r", "period": "week", "key": "2026-11-02", "wentWell": "3 次训练"]]
        let decoded = try JSONDecoder().decode(DayState.self, from: JSONSerialization.data(withJSONObject: object))
        let reloaded = try JSONDecoder().decode(DayState.self, from: JSONEncoder().encode(decoded))
        let moment = try XCTUnwrap(reloaded.entries[0].moments?.first)
        XCTAssertEqual(moment.title, "Gym Session")
        XCTAssertEqual(moment.layers?.first?.w, 50)
        XCTAssertEqual(moment.layers?.first?.crop?.zoom, 1.5)
        // V3.6 photo editor: the original and the edit settings survive.
        XCTAssertEqual(moment.layers?.first?.sourceRef, "media:orig")
        XCTAssertEqual(moment.layers?.first?.edit?.filter, "warm")
        XCTAssertEqual(moment.layers?.first?.edit?.text?.value, "周末")
        XCTAssertEqual(moment.layers?.first?.shape, "heart")
        // V5.2 hand drawing: stays a drawing (not a layout photo).
        XCTAssertEqual(moment.layers?.last?.drawing, true)
        XCTAssertEqual(moment.layers?.last?.aspect, 1.5)
        XCTAssertEqual(moment.textStyle?.color, "#7D8E66")
        XCTAssertEqual(moment.bodyStyle?.size, 16)
        XCTAssertEqual(moment.music, "rainy-window")
        XCTAssertEqual(moment.capturedAt, "2026-11-09T08:10:00.000Z")
        XCTAssertEqual(moment.kit, "blush")
        XCTAssertEqual(moment.layoutStyle, "cozy")
        // V6.5: a text layer bound to a Moment's words decodes too.
        let bound = try JSONDecoder().decode(StickerLayer.self, from: Data(##"{"id":"t","kind":"text","text":"","x":50,"y":90,"scale":1,"rotation":0,"bind":"title","of":"m1","excerpt":20,"gen":true,"chip":"#B4547A"}"##.utf8))
        XCTAssertEqual(bound.bind, "title")
        XCTAssertEqual(bound.of, "m1")
        XCTAssertEqual(bound.gen, true)
        // V10.19: a photo's own words and the line bound to them, and a page's quick type.
        let captioned = try JSONDecoder().decode(StickerLayer.self, from: Data(#"{"id":"p1","kind":"photo","text":"a.jpg","x":50,"y":40,"scale":1,"rotation":0,"mediaRef":"media:p1","caption":"第一杯：拉花是一只小熊"}"#.utf8))
        XCTAssertEqual(captioned.caption, "第一杯：拉花是一只小熊")
        // V10.63: a sound's look on the paper and its 20 bars (optional; older ones have neither).
        let vinyl = try JSONDecoder().decode(StickerLayer.self, from: Data(#"{"id":"a1","kind":"audio","text":"","x":50,"y":80,"scale":1,"rotation":0,"clipId":"c1","w":56,"skin":"vinyl"}"#.utf8))
        XCTAssertEqual(vinyl.skin, "vinyl")
        XCTAssertEqual(try JSONDecoder().decode(StickerLayer.self, from: JSONEncoder().encode(vinyl)).skin, "vinyl")
        let voice = try JSONDecoder().decode(JournalMedia.self, from: Data(#"{"id":"c1","kind":"audio","name":"Voice","mime":"audio/webm","source":"media:c1","duration":12,"peaks":[0.2,1,0.5]}"#.utf8))
        XCTAssertEqual(voice.peaks?.count, 3)
        let oldVoice = try JSONDecoder().decode(JournalMedia.self, from: Data(#"{"id":"c1","kind":"audio","name":"Voice","mime":"audio/webm","source":"media:c1"}"#.utf8))
        XCTAssertNil(oldVoice.peaks)
        // V10.60: a book's page order (optional; older books have none).
        let ordered = try JSONDecoder().decode(JournalBook.self, from: Data(#"{"id":"b","title":"T","category":"c","color":"blush","cover":"🌷","pageOrder":"custom","customOrder":["2026-11-13|m1","2026-11-10|"]}"#.utf8))
        XCTAssertEqual(ordered.pageOrder, "custom")
        XCTAssertEqual(ordered.customOrder?.last, "2026-11-10|")
        let plain = try JSONDecoder().decode(JournalBook.self, from: Data(#"{"id":"b","title":"T","category":"c","color":"blush","cover":"🌷"}"#.utf8))
        XCTAssertNil(plain.pageOrder)
        // V10.74: the example photos kept with a book (optional; older books have none).
        XCTAssertNil(plain.coverSample)
        let kept = try JSONDecoder().decode(JournalBook.self, from: Data(#"{"id":"b","title":"T","category":"c","color":"blush","cover":"🌷","coverTemplate":"pet-tag","coverSample":{"template":"pet-tag","own":"","photos":["photo:beach-dog"]}}"#.utf8))
        XCTAssertEqual(kept.coverSample?.template, "pet-tag")
        XCTAssertEqual(kept.coverSample?.photos, ["photo:beach-dog"])
        XCTAssertEqual(try JSONDecoder().decode(JournalBook.self, from: JSONEncoder().encode(kept)).coverSample, kept.coverSample)
        // V10.78: a chosen cover font (optional; older books have none).
        XCTAssertNil(plain.coverFontChosen)
        let chosen = try JSONDecoder().decode(JournalBook.self, from: Data(#"{"id":"b","title":"T","category":"c","color":"blush","cover":"🌷","coverFont":"song","coverFontChosen":true}"#.utf8))
        XCTAssertEqual(chosen.coverFontChosen, true)
        // V10.97: a memory book (Memory Studio) — optional; every other book has none.
        XCTAssertNil(plain.memory)
        let memory = try JSONDecoder().decode(JournalBook.self, from: Data(#"{"id":"mb","title":"十一月的回忆","category":"回忆","color":"sage","cover":"🏔️","coverTemplate":"magazine-minimal","coverImage":"media:p1","memory":{"from":"2026-11-23","to":"2026-11-25","state":"draft","style":"editorial","ratio":"9:16","newDays":["2026-11-23"]}}"#.utf8))
        XCTAssertEqual(memory.memory?.from, "2026-11-23")
        XCTAssertEqual(memory.memory?.state, "draft")
        XCTAssertEqual(memory.memory?.newDays, ["2026-11-23"])
        XCTAssertEqual(try JSONDecoder().decode(JournalBook.self, from: JSONEncoder().encode(memory)).memory, memory.memory)
        // V10.99: phone pages (9:16) — optional; older books and pages read as 4:5 (nil).
        XCTAssertEqual(memory.memory?.ratio, "9:16")
        XCTAssertNil(plain.memory?.ratio)
        let phonePage = try JSONDecoder().decode(JournalMoment.self, from: Data(#"{"id":"m1","title":"","body":"","pageRatio":"9:16","layoutTemplate":"scrapbook"}"#.utf8))
        XCTAssertEqual(phonePage.pageRatio, "9:16")
        let paperPage = try JSONDecoder().decode(JournalMoment.self, from: Data(#"{"id":"m2","title":"","body":""}"#.utf8))
        XCTAssertNil(paperPage.pageRatio)
        // V10.116 (CAP-120): a page's shape before a Book Style ratio change — optional.
        XCTAssertNil(paperPage.ratioOrigin)
        let refitted = try JSONDecoder().decode(JournalMoment.self, from: Data(#"{"id":"m3","title":"","body":"","pageRatio":"9:16","ratioOrigin":{"ratio":"4:5","before":{"p1":{"x":35,"y":30,"w":55,"h":36,"scale":1}},"after":{"p1":{"x":35,"y":38.4,"w":55,"h":20.3,"scale":1}}}}"#.utf8))
        XCTAssertEqual(refitted.ratioOrigin?.ratio, "4:5")
        XCTAssertEqual(refitted.ratioOrigin?.before["p1"]?["w"], 55)
        XCTAssertEqual(try JSONDecoder().decode(JournalMoment.self, from: JSONEncoder().encode(refitted)).ratioOrigin, refitted.ratioOrigin)
        // Round 6 (CAP-165): origins kept by 0.3.0 (14) have no scale; new ones may.
        XCTAssertNil(refitted.ratioOrigin?.scale)
        let scaled = try JSONDecoder().decode(JournalMoment.self, from: Data(#"{"id":"m4","title":"","body":"","pageRatio":"1:1","ratioOrigin":{"ratio":"4:5","scale":0.8,"before":{"p1":{"x":35,"y":30,"w":55,"h":36,"scale":1}},"after":{"p1":{"x":35,"y":30,"w":44,"h":28.8,"scale":0.8}}}}"#.utf8))
        XCTAssertEqual(scaled.ratioOrigin?.scale, 0.8)
        XCTAssertEqual(try JSONDecoder().decode(JournalMoment.self, from: JSONEncoder().encode(scaled)).ratioOrigin?.scale, 0.8)
        // V10.117 (CAP-120): an App-laid page's layout before a ratio change — optional.
        XCTAssertNil(paperPage.ratioRelaid)
        let relaid = try JSONDecoder().decode(JournalMoment.self, from: Data(#"{"id":"m4","title":"","body":"","pageRatio":"9:16","layoutTemplate":"scrapbook","ratioRelaid":{"ratio":"4:5","look":"866:-47","keep":{"layers":[{"id":"t1","kind":"text","x":50,"y":49.8,"bind":"title"}],"layoutStyle":"editorial","layoutVariant":0}}}"#.utf8))
        XCTAssertNotNil(relaid.ratioRelaid)
        XCTAssertEqual(try JSONDecoder().decode(JournalMoment.self, from: JSONEncoder().encode(relaid)).ratioRelaid, relaid.ratioRelaid)
        // V10.101: Date Tag and Book Style — optional; older books and pages decode with nil.
        let styled = try JSONDecoder().decode(JournalBook.self, from: Data(#"{"id":"b","title":"t","category":"c","color":"sage","cover":"x","bookStyle":{"dateTag":{"show":false,"lang":"en","format":"long","year":true},"frame":"border","folio":"off"}}"#.utf8))
        XCTAssertEqual(styled.bookStyle?.dateTag?.lang, "en")
        XCTAssertEqual(styled.bookStyle?.dateTag?.show, false)
        XCTAssertEqual(styled.bookStyle?.frame, "border")
        XCTAssertEqual(try JSONDecoder().decode(JournalBook.self, from: JSONEncoder().encode(styled)).bookStyle, styled.bookStyle)
        XCTAssertNil(plain.bookStyle)
        let tagged = try JSONDecoder().decode(JournalMoment.self, from: Data(#"{"id":"m3","title":"","body":"","captureDate":"2026-11-28","phoneVariant":2,"dateTag":{"source":"custom","custom":"2026-12-01"}}"#.utf8))
        XCTAssertEqual(tagged.captureDate, "2026-11-28")
        XCTAssertEqual(tagged.phoneVariant, 2)
        XCTAssertEqual(tagged.dateTag?.custom, "2026-12-01")
        XCTAssertNil(paperPage.dateTag)
        // Round 9 (CAP-233): where a 今日灵感 page's question sits — optional;
        // pages made before have none, and it survives a round trip.
        let reflect = try JSONDecoder().decode(JournalMoment.self, from: Data(#"{"id":"m4","title":"晚霞像橘子汽水","body":"","captureDate":"2026-12-07","prompt":{"id":"q1","text":"今天有什么小事让你觉得还不错？"},"promptSpot":{"y":24.5,"rule":31.2}}"#.utf8))
        XCTAssertEqual(reflect.promptSpot?.y, 24.5)
        XCTAssertEqual(reflect.promptSpot?.rule, 31.2)
        XCTAssertEqual(try JSONDecoder().decode(JournalMoment.self, from: JSONEncoder().encode(reflect)).promptSpot, reflect.promptSpot)
        XCTAssertNil(tagged.promptSpot)
        // Round 10 (CAP-293): the look of a 今日灵感 page — optional, kept on a round trip.
        XCTAssertNil(reflect.reflectLayout)
        let led = try JSONDecoder().decode(JournalMoment.self, from: Data(#"{"id":"m5","title":"","body":"","prompt":{"id":"q1","text":"q"},"promptSpot":{"y":20,"rule":26},"reflectLayout":"photo"}"#.utf8))
        XCTAssertEqual(led.reflectLayout, "photo")
        XCTAssertEqual(try JSONDecoder().decode(JournalMoment.self, from: JSONEncoder().encode(led)).reflectLayout, "photo")
        // V10.112 (CAP-E006 / CAP-063): a book's page shape, square pages and
        // looks chosen by hand — all optional; older books and pages have none.
        XCTAssertNil(plain.pageRatio)
        XCTAssertNil(paperPage.styleOwn)
        let shaped = try JSONDecoder().decode(JournalBook.self, from: Data(#"{"id":"b9","title":"t","category":"c","color":"sage","cover":"x","pageRatio":"9:16"}"#.utf8))
        XCTAssertEqual(shaped.pageRatio, "9:16")
        XCTAssertEqual(try JSONDecoder().decode(JournalBook.self, from: JSONEncoder().encode(shaped)).pageRatio, "9:16")
        let square = try JSONDecoder().decode(JournalMoment.self, from: Data(#"{"id":"m4","title":"","body":"","pageRatio":"1:1","styleOwn":{"paper":true},"layers":[{"id":"w","kind":"text","text":"楷体","x":50,"y":50,"scale":0.8,"rotation":0,"fontId":"kai","styleOwn":{"font":true}}]}"#.utf8))
        XCTAssertEqual(square.pageRatio, "1:1")
        XCTAssertEqual(square.styleOwn?["paper"], true)
        XCTAssertEqual(square.layers?.first?.styleOwn?["font"], true)
        XCTAssertEqual(try JSONDecoder().decode(JournalMoment.self, from: JSONEncoder().encode(square)), square)
        // V10.114: a words page that continues another (接到下一页); optional.
        XCTAssertNil(paperPage.wordsFrom)
        let continued = try JSONDecoder().decode(JournalMoment.self, from: Data(#"{"id":"m5","title":"","body":"接着写","layoutTemplate":"text","wordsFrom":"m4","wordsJoin":"\n"}"#.utf8))
        XCTAssertEqual(continued.wordsFrom, "m4")
        XCTAssertEqual(continued.wordsJoin, "\n")
        XCTAssertEqual(try JSONDecoder().decode(JournalMoment.self, from: JSONEncoder().encode(continued)), continued)
        // V10.78: the Memory Wall setting (optional).
        let wall = try JSONDecoder().decode(MemoryWallSetting.self, from: Data(#"{"version":1,"order":"custom","hidden":{"photo:m1:l1":{"at":"2026-11-15T00:00:00Z","ref":"media:p1"}},"pages":[{"key":"page:m2","addedAt":"2026-11-15T00:00:00Z"}],"custom":["page:m2","photo:m1:l1"]}"#.utf8))
        XCTAssertEqual(wall.order, "custom")
        XCTAssertEqual(wall.hidden?["photo:m1:l1"]?.ref, "media:p1")
        XCTAssertEqual(wall.pages?.first?.key, "page:m2")
        XCTAssertEqual(try JSONDecoder().decode(MemoryWallSetting.self, from: JSONEncoder().encode(wall)), wall)
        // V10.84: the stamped dates (optional; older journals have none).
        let stamped = try JSONDecoder().decode([String: RecordedDay].self, from: Data(#"{"2026-11-05":{"at":"2026-11-05T10:00:00.000Z"},"2026-11-17":{}}"#.utf8))
        XCTAssertEqual(stamped["2026-11-05"]?.at, "2026-11-05T10:00:00.000Z")
        XCTAssertNil(stamped["2026-11-17"]?.at)
        XCTAssertEqual(try JSONDecoder().decode([String: RecordedDay].self, from: JSONEncoder().encode(stamped)), stamped)
        // V10.105: 最近删除 (optional; older journals have none). The copies round-trip whole.
        let trash = try JSONDecoder().decode([TrashItem].self, from: Data(#"[{"id":"t1","kind":"book","deletedAt":"2026-12-03T10:00:00.000Z","bookId":"b1","book":{"id":"b1","title":"看看","category":"Daily Life","pageOrder":"custom"},"shelfIndex":2,"pages":[{"date":"2026-11-20","momentId":"m1","at":0,"entry":{"id":"m1","title":"车票","layers":[]},"draft":null}],"shells":[]},{"id":"t2","kind":"page","deletedAt":"2026-12-03T11:00:00.000Z","bookId":"b2","pages":[{"date":"2026-11-21","momentId":"","at":-1,"entry":{"id":"e1","date":"2026-11-21","title":"","body":"x"},"draft":null}]}]"#.utf8))
        XCTAssertEqual(trash.count, 2)
        XCTAssertEqual(trash[0].kind, "book")
        XCTAssertEqual(trash[0].shelfIndex, 2)
        XCTAssertNil(trash[1].book)
        XCTAssertEqual(try JSONDecoder().decode([TrashItem].self, from: JSONEncoder().encode(trash)), trash)
        // V10.80: a page answering 每日一问, and a thought added later for one photo (both optional).
        let asked = try JSONDecoder().decode(JournalMoment.self, from: Data(#"{"id":"m9","title":"今天的咖啡 really good","prompt":{"id":"quiet","text":"今天有没有一段安静的时间？"}}"#.utf8))
        XCTAssertEqual(asked.prompt?.id, "quiet")
        XCTAssertEqual(try JSONDecoder().decode(JournalMoment.self, from: JSONEncoder().encode(asked)).prompt, asked.prompt)
        XCTAssertNil(try JSONDecoder().decode(JournalMoment.self, from: Data(#"{"id":"m10"}"#.utf8)).prompt)
        let note = try JSONDecoder().decode(StickerLayer.self, from: Data(#"{"id":"t1","kind":"text","text":"补一句","x":50,"y":80,"scale":1,"rotation":0,"forPhoto":"p2"}"#.utf8))
        XCTAssertEqual(note.forPhoto, "p2")
        // V10.58: when a photo was taken, where that time came from, and its place in the picked order.
        let timed = try JSONDecoder().decode(StickerLayer.self, from: Data(#"{"id":"p2","kind":"photo","text":"b.jpg","x":50,"y":40,"scale":1,"rotation":0,"mediaRef":"media:p2","capturedAt":"2026-11-09T08:10:00.000Z","captureTimeSource":"exif-original","photoOrder":2}"#.utf8))
        XCTAssertEqual(timed.capturedAt, "2026-11-09T08:10:00.000Z")
        XCTAssertEqual(timed.captureTimeSource, "exif-original")
        XCTAssertEqual(timed.photoOrder, 2)
        let again = try JSONDecoder().decode(StickerLayer.self, from: JSONEncoder().encode(timed))
        XCTAssertEqual(again.photoOrder, 2)
        let captionLine = try JSONDecoder().decode(StickerLayer.self, from: Data(#"{"id":"c1","kind":"text","text":"","x":50,"y":60,"scale":1,"rotation":0,"bind":"caption","captionOf":"p1","gen":true}"#.utf8))
        XCTAssertEqual(captionLine.captionOf, "p1")
        let typed = try JSONDecoder().decode(PageTypeStyle.self, from: Data(##"{"fontId":"song","color":"#6D8299","bold":true,"align":"left","scale":1.15}"##.utf8))
        XCTAssertEqual(typed.fontId, "song")
        XCTAssertEqual(try JSONDecoder().decode(StickerLayer.self, from: JSONEncoder().encode(captioned)).caption, captioned.caption, "survives a Swift round trip")
        // V10.20: a crop chosen in the crop editor (non-destructive) survives a Swift round trip.
        let cropped = try JSONDecoder().decode(StickerLayer.self, from: Data(#"{"id":"p2","kind":"photo","text":"b.jpg","x":50,"y":40,"scale":1,"rotation":0,"mediaRef":"media:p2","crop":{"x":56.04,"y":87.3,"zoom":1.243,"rect":{"x":0.3365,"y":0.1705,"w":0.3995,"h":0.8047},"aspect":1.5106}}"#.utf8))
        XCTAssertEqual(cropped.crop?.rect?.w, 0.3995)
        XCTAssertEqual(try JSONDecoder().decode(StickerLayer.self, from: JSONEncoder().encode(cropped)).crop, cropped.crop)
        XCTAssertEqual(moment.media?.first?.origin, "recording")
        // Page backgrounds and library photos keep their references.
        XCTAssertEqual(moment.backdrop, "scene:color-peach")
        XCTAssertEqual(reloaded.entries[0].backdrop, "scene:sky-moon")
        XCTAssertEqual(reloaded.entries[0].photo, "photo:latte-art")
        XCTAssertEqual(reloaded.entries[0].layers.first?.habitId, "move")
        XCTAssertEqual(reloaded.checks.first?.note, "左腿发力更好")
        XCTAssertEqual(reloaded.reflections?.first?.wentWell, "3 次训练")
        // Editing a note keeps one check per habit/date, so weekly counts stay the same.
        XCTAssertEqual(reloaded.weeklyCount(habitId: "move", date: "2026-11-07"), 1)
    }

    func testSharedResourcesAndDates() throws {
        let tokens = try SharedResources.decode(DesignTokens.self, named: "design-tokens")
        XCTAssertEqual(tokens.colors["cream"], "#F8F5EF")
        XCTAssertGreaterThan(try SharedResources.mediaData(named: "coffee").count, 1000)
        let features = try SharedResources.decode(FeatureDefinition.self, named: "features")
        XCTAssertEqual(features.tabs.map(\.id), ["home", "calendar", "studio", "growth", "books", "community"])
        // V6.6: Growth has no tab of its own (Home's "today" card + "My habits");
        // V10.17: community is a Labs page — the release app has four tabs.
        XCTAssertEqual(features.tabs.filter { $0.inNav != false && $0.labs != true }.map(\.id), ["home", "calendar", "studio", "books"])
        XCTAssertEqual(DayKey.weekStart("2026-11-08"), "2026-11-02")
        XCTAssertEqual(DayKey.adding(1, to: "2026-12-31"), "2027-01-01")
    }

    func testChecksAndJournalUpsertShareDate() throws {
        let seed = try SharedResources.decode(Seed.self, named: "seed")
        var state = DayState(seed: seed, today: "2026-11-07")
        state.toggleCheck(habitId: "reading", date: "2026-11-07", minutes: 25)
        XCTAssertEqual(state.weeklyCount(habitId: "reading", date: "2026-11-08"), 1)
        XCTAssertEqual(state.checks.first?.minutes, 25)
        let entry = JournalEntry(date: "2026-11-07", title: "今天读了书")
        state.save(entry)
        XCTAssertEqual(state.entries.filter { $0.date == "2026-11-07" }.count, 1)
        XCTAssertEqual(state.checks.first?.date, state.entries.first?.date)
        state.toggleCheck(habitId: "reading", date: "2026-11-07")
        XCTAssertTrue(state.checks.isEmpty)
        let encoded = try JSONEncoder().encode(state)
        XCTAssertEqual(try JSONDecoder().decode(DayState.self, from: encoded).entries.first?.title, "今天读了书")
    }

    // V10.44: a day cover hidden from reading, and the cover's own photo per Moment, survive a round trip.
    func testDayCoverHiddenAndCoverPhotosRoundTrip() throws {
        let json = #"{"id":"d","date":"2026-11-13","title":"","body":"","mood":"","bookId":"daily","photo":"","template":"minimal","font":"system","layers":[],"isDemo":false,"updatedAt":"2026-11-13T00:00:00.000Z","media":[],"fieldValues":{},"visibility":"private","layoutTemplate":"scrapbook","dayCoverHidden":true,"coverPhotos":{"m1":{"reference":"media:abc","name":"latte","aspect":1.5}}}"#
        let entry = try JSONDecoder().decode(JournalEntry.self, from: Data(json.utf8))
        XCTAssertEqual(entry.dayCoverHidden, true)
        XCTAssertEqual(entry.coverPhotos?["m1"]?.reference, "media:abc")
        XCTAssertEqual(entry.coverPhotos?["m1"]?.aspect, 1.5)
        let again = try JSONDecoder().decode(JournalEntry.self, from: JSONEncoder().encode(entry))
        XCTAssertEqual(again, entry)
        // Older entries without them decode as before.
        let older = try JSONDecoder().decode(JournalEntry.self, from: Data(#"{"id":"o","date":"2026-11-01","title":"","body":"","mood":"","bookId":"daily","photo":"","template":"minimal","font":"system","layers":[],"isDemo":false,"updatedAt":"2026-11-01T00:00:00.000Z"}"#.utf8))
        XCTAssertNil(older.dayCoverHidden)
        XCTAssertNil(older.coverPhotos)
    }

    // V2 · Personal Memory Studio: stories, video dates, posters and share
    // choices survive a round trip; older books and pages decode as before.
    func testV2MemoryStudioFieldsRoundTrip() throws {
        let bookJSON = ##"{"id":"b","title":"滑雪","category":"travel","color":"#7D8E66","cover":"","memory":{"from":"2026-11-24","to":"2026-11-26","ratio":"9:16","invited":"later"},"stories":[{"id":"s1","scope":"book","place":"open","text":"写在前面","audio":[{"id":"a1","source":"media:rec1","name":"voice","mime":"audio/mp4","duration":12.5,"recordedAt":"2026-12-03T10:00:00.000Z"}],"createdAt":"2026-12-03T10:00:00.000Z","editedAt":"2026-12-03T10:05:00.000Z"},{"id":"s2","scope":"moment","date":"2026-11-25","momentId":"m1","place":"open","text":"第一次站上雪板","audio":[],"createdAt":"2026-12-10T00:00:00.000Z"}],"share":{"out":"film","ratio":"9:16","fmt":"png","length":"30","hideDate":false,"stories":false,"voice":true,"sound":true,"sign":false}}"##
        let book = try JSONDecoder().decode(JournalBook.self, from: Data(bookJSON.utf8))
        XCTAssertEqual(book.stories?.count, 2)
        XCTAssertEqual(book.stories?.first?.audio?.first?.source, "media:rec1")
        XCTAssertEqual(book.stories?.last?.momentId, "m1")
        XCTAssertEqual(book.memory?.invited, "later")
        XCTAssertEqual(book.share?.out, "film")
        XCTAssertEqual(book.share?.voice, true)
        XCTAssertEqual(try JSONDecoder().decode(JournalBook.self, from: JSONEncoder().encode(book)), book)

        let momentJSON = #"{"id":"m1","bookId":"b","pageRatio":"9:16","captureDate":"2026-11-25","dateSource":"video-created","dateUncertain":true,"importedAt":"2026-12-03T09:00:00.000Z","storyLine":"第一次站上雪板","media":[{"id":"c","kind":"video","name":"ski.mov","mime":"video/quicktime","source":"media:v1","poster":"media:p1","duration":8,"capturedAt":"2026-11-25T17:31:07.000Z","dateSource":"video-original","zone":"-07:00","posterChecked":true}],"layers":[{"id":"w","kind":"text","text":"那天的雪","x":50,"y":30,"scale":1,"rotation":0,"storyId":"s1","storyPart":0,"storyRole":"words","lineHeight":1.55}]}"#
        let moment = try JSONDecoder().decode(JournalMoment.self, from: Data(momentJSON.utf8))
        XCTAssertEqual(moment.dateUncertain, true)
        XCTAssertEqual(moment.dateSource, "video-created")
        XCTAssertEqual(moment.media?.first?.zone, "-07:00")
        XCTAssertEqual(moment.media?.first?.posterChecked, true)
        // V10.111 (CAP-045): a failed cover is counted, not marked checked.
        let retryJSON = #"{"id":"c2","kind":"video","name":"clip.mov","mime":"video/quicktime","source":"media:v2","poster":"","duration":4,"posterTries":2}"#
        let retry = try JSONDecoder().decode(JournalMedia.self, from: Data(retryJSON.utf8))
        XCTAssertEqual(retry.posterTries, 2)
        XCTAssertNil(retry.posterChecked)
        XCTAssertEqual(moment.layers?.first?.storyRole, "words")
        XCTAssertEqual(moment.layers?.first?.lineHeight, 1.55)
        XCTAssertEqual(try JSONDecoder().decode(JournalMoment.self, from: JSONEncoder().encode(moment)), moment)

        // A story page.
        let storyPage = try JSONDecoder().decode(JournalMoment.self, from: Data(#"{"id":"sp","bookId":"b","storyId":"s1","storyPart":1,"storyScope":"book"}"#.utf8))
        XCTAssertEqual(storyPage.storyPart, 1)
        XCTAssertEqual(storyPage.storyScope, "book")

        // Older books and pages: no new fields, nothing lost.
        let older = try JSONDecoder().decode(JournalBook.self, from: Data(##"{"id":"o","title":"Daily","category":"daily","color":"#7D8E66","cover":""}"##.utf8))
        XCTAssertNil(older.stories)
        XCTAssertNil(older.share)
        let olderPage = try JSONDecoder().decode(JournalMoment.self, from: Data(#"{"id":"p"}"#.utf8))
        XCTAssertNil(olderPage.storyId)
        XCTAssertNil(olderPage.dateUncertain)
    }

    func testV10104LivePhotoLayerRoundTrip() throws {
        let json = #"{"id":"m","layers":[{"id":"p","kind":"photo","text":"IMG_0008.jpg","mediaRef":"media:still","x":50,"y":40,"scale":1,"rotation":0,"capturedAt":"2026-11-24T01:15:00.000Z","captureTimeSource":"exif-original","live":{"video":"media:motion","duration":2.5,"aspect":0.75,"captured":"2026-11-24T09:15:00+0800"}},{"id":"q","kind":"photo","text":"b.jpg","mediaRef":"media:b","x":50,"y":70,"scale":1,"rotation":0,"live":{"video":"media:m2","on":false}},{"id":"r","kind":"photo","text":"old.jpg","mediaRef":"media:old","x":20,"y":20,"scale":1,"rotation":0}]}"#
        let moment = try JSONDecoder().decode(JournalMoment.self, from: Data(json.utf8))
        XCTAssertEqual(moment.layers?[0].live?.video, "media:motion")
        XCTAssertEqual(moment.layers?[0].live?.duration, 2.5)
        XCTAssertEqual(moment.layers?[0].live?.captured, "2026-11-24T09:15:00+0800")
        XCTAssertEqual(moment.layers?[1].live?.on, false)
        // An older photo layer: no Live Photo, nothing lost.
        XCTAssertNil(moment.layers?[2].live)
        XCTAssertEqual(try JSONDecoder().decode(JournalMoment.self, from: JSONEncoder().encode(moment)), moment)
    }
}
