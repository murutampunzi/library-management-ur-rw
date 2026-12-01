const categoryModel = require('../models/Category');
const { createAuditLog } = require('../models/AuditLog');

async function list(req, res, next) {
  try {
    const result = await categoryModel.listCategories(req.query);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
}

async function getById(req, res, next) {
  try {
    const cat = await categoryModel.getCategoryById(req.params.id);
    if (!cat) { const err = new Error('Category not found.'); err.statusCode = 404; throw err; }
    res.json({ success: true, data: cat });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const id = await categoryModel.createCategory(req.body);
    await createAuditLog({ user_id: req.user.id, action_type: 'category.create', description: 'Created category', entity_type: 'category', entity_id: id });
    res.status(201).json({ success: true, message: 'Category created.', category_id: id });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    await categoryModel.updateCategory(req.params.id, req.body);
    await createAuditLog({ user_id: req.user.id, action_type: 'category.update', description: 'Updated category', entity_type: 'category', entity_id: req.params.id });
    res.json({ success: true, message: 'Category updated.' });
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    await categoryModel.deleteCategory(req.params.id);
    res.json({ success: true, message: 'Category deleted.' });
  } catch (err) { next(err); }
}

async function subcategories(req, res, next) {
  try {
    const rows = await categoryModel.getSubcategories(req.params.id);
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
}

module.exports = { list, getById, create, update, remove, subcategories };
