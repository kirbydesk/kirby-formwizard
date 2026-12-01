/* kirby-formwizard: conditions, several files, sending once */
(function () {
	function setup(form) {
		if (form.dataset.formwizardReady) return;
		form.dataset.formwizardReady = '1';
		var conditional = form.querySelectorAll('[data-formwizard-field][data-when]');

		// the values of a field: the checked options, else the text
		function values(key) {
			var out = [];
			form.querySelectorAll('[name="fw[' + key + ']"], [name="fw[' + key + '][]"]').forEach(function (el) {
				if (el.disabled) return;
				if (el.type === 'radio' || el.type === 'checkbox') {
					if (el.checked) out.push(el.value);
				} else if (el.value !== '') {
					out.push(el.value);
				}
			});
			return out;
		}

		// in their order: a condition on a hidden field hides this one too
		function update() {
			conditional.forEach(function (field) {
				var show = values(field.dataset.when).indexOf(field.dataset.whenValue) > -1;
				field.hidden = !show;
				field.querySelectorAll('input, select, textarea').forEach(function (el) {
					el.disabled = !show;
				});
			});
		}

		// several files: each choice adds to the list (the browser would
		// replace it), a list below the field with a button to remove one
		form.querySelectorAll('input[type="file"][multiple]').forEach(function (input) {
			if (typeof DataTransfer === 'undefined') return;
			var kept = [];
			var list = document.createElement('ul');
			list.setAttribute('data-formwizard-files', '');
			list.hidden = true;
			(input.parentNode.querySelector('[data-formwizard-limits]') || input).after(list);

			function size(bytes) {
				return bytes >= 1048576 ? (Math.round(bytes / 104857.6) / 10).toLocaleString(document.documentElement.lang || undefined) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
			}
			function showError(text) {
				var field = input.closest('[data-formwizard-field]');
				var error = field.querySelector('[data-formwizard-error]');
				if (!text) {
					if (error && error.hasAttribute('data-formwizard-client')) error.remove();
					return;
				}
				if (!error) {
					error = document.createElement('span');
					error.setAttribute('data-formwizard-error', '');
					error.setAttribute('data-formwizard-client', '');
					error.setAttribute('role', 'alert');
					field.appendChild(error);
				}
				error.textContent = text;
			}
			function render() {
				var transfer = new DataTransfer();
				kept.forEach(function (file) { transfer.items.add(file); });
				input.files = transfer.files;
				list.innerHTML = '';
				kept.forEach(function (file, i) {
					var item = document.createElement('li');
					var name = document.createElement('span');
					name.textContent = file.name;
					var meta = document.createElement('span');
					meta.textContent = size(file.size);
					var remove = document.createElement('button');
					remove.type = 'button';
					remove.textContent = '\u00d7';
					remove.setAttribute('aria-label', (input.dataset.remove || '{name}').replace('{name}', file.name));
					remove.addEventListener('click', function () {
						kept.splice(i, 1);
						showError('');
						render();
						input.dispatchEvent(new Event('input', { bubbles: true }));
					});
					item.append(name, meta, remove);
					list.appendChild(item);
				});
				list.hidden = kept.length === 0;
			}

			input.addEventListener('change', function () {
				var max = parseInt(input.dataset.max, 10) || Infinity;
				var total = parseInt(input.dataset.total, 10) || Infinity;
				var sum = kept.reduce(function (n, f) { return n + f.size; }, 0);
				var error = '';
				Array.prototype.forEach.call(input.files, function (file) {
					var twice = kept.some(function (f) { return f.name === file.name && f.size === file.size; });
					if (twice) return;
					if (file.size > max) { error = input.dataset.errorSize || ''; return; }
					if (sum + file.size > total) { error = input.dataset.errorTotal || ''; return; }
					kept.push(file);
					sum += file.size;
				});
				showError(error);
				render();
			});
		});

		form.addEventListener('change', update);
		form.addEventListener('input', update);
		update();

		// sending once: the button waits for the answer
		form.addEventListener('submit', function () {
			var button = form.querySelector('[type="submit"]');
			if (button) setTimeout(function () { button.disabled = true; }, 0);
		});
		window.addEventListener('pageshow', function () {
			var button = form.querySelector('[type="submit"]');
			if (button) button.disabled = false;
		});
	}

	function init() {
		document.querySelectorAll('form[data-formwizard]').forEach(setup);
	}
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
	else init();
})();
