import {CompareVersionsArticleDirective} from './directives/CompareVersionsArticleDirective';

describe('compare versions', () => {
    beforeEach(window.module('superdesk.apps.authoring.compare_versions'));
    beforeEach(window.module('superdesk.apps.searchProviders'));

    it('can open an item', inject((compareVersions) => {
        const items = compareVersions.items;

        expect(items.length).toBe(0);
        compareVersions.edit({id: 1, version: 3}, 0);
        expect(compareVersions.items.length).toBe(1);
        expect(compareVersions.items).toEqual(items);
    }));

    it('can remove an item from a board', inject((compareVersions) => {
        compareVersions.edit({id: 1, version: 2}, 0);
        compareVersions.edit({id: 1, version: 1}, 1);
        const items = compareVersions.items;

        compareVersions.remove({id: 1, version: 2});
        expect(compareVersions.items.length).toBe(2);
        expect(compareVersions.items).toEqual(items);
    }));

    it('can remove board', inject((compareVersions) => {
        compareVersions.edit({id: 1, version: 3}, 0);
        compareVersions.edit({id: 1, version: 2}, 1);
        compareVersions.edit({id: 1, version: 1}, 2);
        compareVersions.close(1);
        expect(compareVersions.items.length).toBe(2);
    }));
});

describe('compare versions article highlighting', () => {
    function createLink() {
        const scope = {
            $watch: () => undefined,
            article: {version: 1},
        };
        const compareVersions = {versions: [{_current_version: 1}]};
        const content = {setupAuthoring: () => undefined};
        const lock = {isLocked: () => false};

        return CompareVersionsArticleDirective(compareVersions, content, lock, () => undefined).link(scope, null);
    }

    it('preserves repeated HTML tags while highlighting text changes', () => {
        const link = createLink();
        const result = link.highlightDifferences('<p>new <strong>text</strong></p><p>same</p>',
            '<p>old <strong>text</strong></p><p>same</p>');

        expect(result).toContain('<p>');
        expect(result).toContain('<strong>');
        expect(result).toContain('</strong>');
        expect(result.match(/<p>/g).length).toBe(2);
        expect(result.match(/<\/p>/g).length).toBe(2);
        expect(result).toContain('<ins');
        expect(result).toContain('<del');
        expect(result).toContain('new');
        expect(result).toContain('old');
    });

    it('restores tags that occur in only one version', () => {
        const link = createLink();
        const result = link.highlightDifferences('<p><em>text</em></p>', '<p>text</p>');

        expect(result).toContain('<em>');
        expect(result).toContain('</em>');
        expect(result).toContain('text');
    });
});
