class CreateUsers < ActiveRecord::Migration[7.0]
  def change
    create_table :users do |t|
      t.string :line_user_id
      t.string :display_name
      t.string :picture_url

      t.timestamps
    end
    add_index :users, :line_user_id, unique: true
  end
end
