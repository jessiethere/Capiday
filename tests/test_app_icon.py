"""The official app icon is wired into the iOS project and the web app.

2026-12-04: the icon is the 日 mark of the official Capiday logo
(docs/brand/capiday-logo-original.png, tools/make_brand_assets.py).
"""
import json
import struct
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
APPICON = ROOT / 'Native/App/Assets.xcassets/AppIcon.appiconset'


def png_info(path):
    data = path.read_bytes()
    assert data[:8] == b'\x89PNG\r\n\x1a\n', f'{path} is not a PNG'
    width, height, depth, color = struct.unpack('>IIBB', data[16:26])
    return width, height, color  # color type 2 = RGB (opaque), 6 = RGBA


class AppIconTests(unittest.TestCase):
    def test_ios_icon_is_an_opaque_1024_square(self):
        contents = json.loads((APPICON / 'Contents.json').read_text(encoding='utf-8'))
        image = contents['images'][0]
        self.assertEqual((image['idiom'], image['platform'], image['size']), ('universal', 'ios', '1024x1024'))
        self.assertEqual(png_info(APPICON / image['filename']), (1024, 1024, 2), 'opaque RGB, no alpha, no pre-rounded corners')
        self.assertTrue((APPICON.parent / 'Contents.json').is_file())

    def test_xcode_project_uses_the_asset_catalog(self):
        project = (ROOT / 'Native/LittleDays.xcodeproj/project.pbxproj').read_text(encoding='utf-8')
        self.assertIn('path = Assets.xcassets;', project)
        self.assertIn('lastKnownFileType = folder.assetcatalog;', project)
        self.assertIn('A00000000000000000000016 /* Assets.xcassets in Resources */,', project, 'the catalog is in the Resources build phase')
        self.assertEqual(project.count('ASSETCATALOG_COMPILER_APPICON_NAME = AppIcon;'), 2, 'Debug and Release')
        # 2026-11-14: the App Store Connect / TestFlight app is com.capiday.app (App ID 6834636756).
        # Changing it would install a different app and leave existing journals behind.
        self.assertEqual(project.count('PRODUCT_BUNDLE_IDENTIFIER = com.capiday.app;'), 2, 'bundle id = the TestFlight app')
        self.assertEqual(project.count('INFOPLIST_KEY_CFBundleDisplayName = Capiday;'), 2, 'shown as Capiday')
        self.assertEqual(project.count('{'), project.count('}'))
        self.assertEqual(project.count('('), project.count(')'))

    def test_web_icons_are_linked_and_present(self):
        html = (ROOT / 'Public/index.html').read_text(encoding='utf-8')
        for name, size, color in [('favicon-32.png', 32, 6), ('icon-192.png', 192, 6), ('apple-touch-icon.png', 180, 2)]:
            self.assertIn(f'href="icons/{name}"', html)
            self.assertEqual(png_info(ROOT / 'Public/icons' / name), (size, size, color), name)
        self.assertNotIn('🌷', html, 'the old emoji favicon is gone')

    def test_source_artwork_is_kept(self):
        self.assertEqual(png_info(ROOT / 'docs/brand/LD-app-icon-original.png')[:2], (1254, 1254))
        self.assertEqual(png_info(ROOT / 'docs/brand/capiday-app-icon-original.png')[:2], (1254, 1254), 'the Captain icon, kept for history')
        self.assertEqual(png_info(ROOT / 'docs/brand/capiday-logo-original.png')[:2], (1536, 1024), 'the official logo (2026-12-04)')

    def test_brand_assets_from_the_official_logo(self):
        brand = ROOT / 'docs/brand'
        # The app icon is the master made from the logo, byte for byte.
        self.assertEqual((APPICON / 'AppIcon-1024.png').read_bytes(), (brand / 'capiday-app-icon-1024.png').read_bytes())
        for name in ['capiday-mark.png', 'capiday-wordmark.png', 'capiday-seal.png', 'capiday-logo-full-transparent.png']:
            self.assertEqual(png_info(brand / name)[2], 6, f'{name} is transparent (RGBA)')
        self.assertEqual(png_info(brand / 'capiday-logo-full.png')[2], 2, 'the full logo on paper is opaque')
        for name in ['capiday-mark.png', 'capiday-wordmark.png', 'capiday-logo.png']:
            self.assertEqual(png_info(ROOT / 'Public/brand' / name)[2], 6, name)
        launch = ROOT / 'Native/App/Assets.xcassets/LaunchMark.imageset'
        files = {i.get('filename') for i in json.loads((launch / 'Contents.json').read_text())['images']}
        self.assertEqual(files - {None}, {'LaunchMark@2x.png', 'LaunchMark@3x.png'})
        for name in files - {None}:
            self.assertTrue((launch / name).is_file())

    def test_launch_screen_shows_the_mark_on_paper(self):
        import plistlib
        info = plistlib.loads((ROOT / 'Native/App/Info.plist').read_bytes())
        self.assertEqual(info['UILaunchScreen'], {'UIColorName': 'LaunchBackground', 'UIImageName': 'LaunchMark', 'UIImageRespectsSafeAreaInsets': True})
        project = (ROOT / 'Native/LittleDays.xcodeproj/project.pbxproj').read_text(encoding='utf-8')
        self.assertEqual(project.count('INFOPLIST_FILE = App/Info.plist;'), 2, 'Debug and Release')
        self.assertNotIn('INFOPLIST_KEY_UILaunchScreen_Generation', project, 'the launch screen comes from Info.plist')
        color = json.loads((ROOT / 'Native/App/Assets.xcassets/LaunchBackground.colorset/Contents.json').read_text())
        c = color['colors'][0]['color']['components']
        self.assertEqual((c['red'], c['green'], c['blue']), ('0xF8', '0xF5', '0xEF'), 'the same paper as the web shell (248, 245, 239)')


if __name__ == '__main__':
    unittest.main()
