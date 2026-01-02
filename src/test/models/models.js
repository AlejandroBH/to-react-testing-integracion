// Models
const User = sequelize.define("User", { name: STRING, email: STRING });
const Post = sequelize.define("Post", { title: STRING, content: TEXT });
const Comment = sequelize.define("Comment", { text: TEXT });

// Relaciones
User.hasMany(Post);
Post.belongsTo(User);
Post.hasMany(Comment);
Comment.belongsTo(Post);
User.hasMany(Comment);
Comment.belongsTo(User);

// Test de relaciones
describe("User-Post-Comment relationships", () => {
  test("usuario puede tener múltiples posts con comments", async () => {
    const user = await User.create({ name: "Juan", email: "juan@test.com" });
    const post = await Post.create({
      title: "Mi Post",
      content: "Contenido",
      userId: user.id,
    });
    const comment = await Comment.create({
      text: "Buen post!",
      userId: user.id,
      postId: post.id,
    });

    // Verificar relaciones con includes
    const userWithRelations = await User.findByPk(user.id, {
      include: [
        {
          model: Post,
          include: [Comment],
        },
      ],
    });

    expect(userWithRelations.Posts).toHaveLength(1);
    expect(userWithRelations.Posts[0].Comments).toHaveLength(1);
    expect(userWithRelations.Posts[0].Comments[0].text).toBe("Buen post!");
  });

  test("eliminar usuario cascada posts y comments", async () => {
    const user = await User.create({ name: "Juan", email: "juan@test.com" });
    await Post.create({ title: "Post", content: "Content", userId: user.id });

    await user.destroy();

    const postsCount = await Post.count();
    const commentsCount = await Comment.count();

    expect(postsCount).toBe(0); // Eliminados en cascada
    expect(commentsCount).toBe(0);
  });
});
