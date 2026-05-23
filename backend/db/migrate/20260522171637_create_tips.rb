class CreateTips < ActiveRecord::Migration[7.0]
  def change
    create_table :tips do |t|
      t.references :user,     null: false, foreign_key: true
      t.string     :title,    null: false
      t.text       :content,  null: false
      t.string     :category, null: false, default: 'general'
      t.string     :season
      t.string     :crop_name
      t.string     :region
      t.boolean    :published, default: true
      t.integer    :likes,     default: 0

      t.timestamps
    end
    add_index :tips, :category
    add_index :tips, :published
  end
end