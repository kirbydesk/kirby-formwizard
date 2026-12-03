<?php

/**
 * A field's condition on Kirby 6, which only knows fields as classes (Kirby
 * 5: an array, see index.php) – Kirby's select as it is. Loaded on Kirby 6
 * only.
 */
class FwwhenField extends \Kirby\Form\Field\SelectField
{
}

return FwwhenField::class;
