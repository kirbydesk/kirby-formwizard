/**
 * The Panel menu with groups to unfold: entries with the same `menuGroup`
 * ({ id, text, icon }) – two or more – under one button; a single one stays
 * as it is. Unfolded as the visitor left it (remembered in the browser), or
 * when one of them is open; folded by hand, it stays folded.
 */
const key = (id) => 'kirbydesk.menu.' + id;

const remembered = (id) => {
	try {
		return localStorage.getItem(key(id)) === 'open';
	} catch (e) {
		return false;
	}
};

export default {
	extends: 'k-panel-menu',
	data() {
		return { unfolded: {} };
	},
	computed: {
		menus() {
			const entries = this.$panel.menu.entries;
			const count = {};
			for (const entry of entries) {
				if (entry?.menuGroup) count[entry.menuGroup.id] = (count[entry.menuGroup.id] ?? 0) + 1;
			}

			const out = [];
			const seen = {};
			for (const entry of entries) {
				const group = entry?.menuGroup;
				if (!group) {
					out.push(entry);
					continue;
				}
				const { menuGroup, ...button } = entry;
				if (count[group.id] < 2) {
					out.push(button);
					continue;
				}
				const children = entries.filter((e) => e?.menuGroup?.id === group.id);
				const current = children.some((e) => e.current);
				const open = this.unfolded[group.id] ?? (current || remembered(group.id));
				if (!seen[group.id]) {
					seen[group.id] = true;
					// (something new in it: the sum of its badges instead of the arrow)
					const sum = children.reduce((total, e) => total + (parseInt(e.badge?.text, 10) || 0), 0);
					out.push({
						// (its state in the id: the button passes on no other attribute)
						id: 'k-menu-group-' + (open ? 'open-' : '') + group.id,
						text: group.text,
						icon: group.icon,
						dropdown: sum === 0,
						...(sum ? { badge: { text: String(sum), theme: 'notice' } } : {}),
						click: () => this.toggleGroup(group.id, open),
					});
				}
				if (open) out.push({ ...button, id: 'k-menu-child-' + group.id + '-' + out.length });
			}
			return this.$helper.array.split(out, '-');
		},
	},
	methods: {
		toggleGroup(id, open) {
			// (the menu folded to its icons: opened, the group unfolded)
			if (!this.$panel.menu.isOpen) {
				this.$panel.menu.toggle();
				open = false;
			}
			this.unfolded = { ...this.unfolded, [id]: !open };
			try {
				localStorage.setItem(key(id), open ? 'closed' : 'open');
			} catch (e) {}
		},
	},
};
