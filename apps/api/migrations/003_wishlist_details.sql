-- Дополнительные поля пожеланий: ориентир цены и категория подарка.
-- Существующие строки остаются без категории и цены (NULL).
ALTER TABLE wishlist_items ADD COLUMN price INTEGER;
ALTER TABLE wishlist_items ADD COLUMN category TEXT;
